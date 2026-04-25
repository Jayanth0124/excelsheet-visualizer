import json, re, os, argparse, logging, requests
from datetime import datetime
from typing import Any, Dict
from PyPDF2 import PdfReader
from dotenv import load_dotenv

logger = logging.getLogger(__name__)

# ---------------- LOGGER ----------------
def setup_logger(level='INFO'):
    logging.basicConfig(
        level=getattr(logging, level.upper(), logging.INFO),
        format='%(asctime)s | %(levelname)s | %(message)s',
        datefmt='%H:%M:%S',
        force=True
    )

# ---------------- CONFIG ----------------
def load_api_config():
    load_dotenv()
    api_key = os.getenv('PORTKEY_API_KEY') or os.getenv('API_KEY')
    if not api_key:
        raise ValueError('Missing API key')

    base_url = (os.getenv('PORTKEY_BASE_URL') or 'https://portkey.syngenta.com/v1').rstrip('/')

    return {
        'api_key': api_key,
        'base_url': base_url,
        'model': '@openai-aifoundry-swc-001/gpt-4.1',
        'headers': {
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json'
        }
    }

# ---------------- PDF ----------------
def extract_pdf_text(pdf_path):
    reader = PdfReader(pdf_path)
    pages = []
    for i, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ''
        pages.append(text.strip())
    return "\n\n".join(pages)

# ---------------- IMPROVED PREPROCESSING ----------------
def structure_text(text):
    """
    Improved text preprocessing to maintain structure while fixing formatting issues
    """
    # Fix broken colon lines (e.g., "\n  :\n" -> ": ")
    text = re.sub(r'\n\s*:\s*', ': ', text)
    
    # Fix broken words across lines (lowercase-to-lowercase only)
    # This preserves section headers while fixing mid-word breaks
    text = re.sub(r'([a-z])\n([a-z])', r'\1 \2', text)
    
    # Remove page headers/footers that don't contain section content
    text = re.sub(r'SAFETY DATA SHEET\s*\n', '', text)
    text = re.sub(r'\b\d+\s*/\s*\d+\b', '', text)
    
    # Normalize "Components:" lines to ensure they're recognized
    text = re.sub(r'\nComponents:\s*\n', '\nComponents:\n', text)
    
    # Fix common component name patterns (preserve colons for subsections)
    # E.g., "spiropidion:" or "methylcyclohexane:"
    text = re.sub(r'\n([a-z][a-zA-Z0-9\s\(\),\-]+):\s*\n', r'\n\1:\n', text)
    
    return text

# ---------------- IMPROVED CHUNKING ----------------
def create_chunks(text, max_chars=12000):
    """
    Smart chunking that preserves complete sections and subsections
    """

    # 🔥 CRITICAL FIX: Extract Section 11 completely (do NOT split it)
    # 🔥 CRITICAL FIX: Preserve Section 11 position (DO NOT MOVE IT)

    sections = re.split(r'(?=\b\d{1,2}\.\s+[A-Z][A-Z\s]+)', text)

    chunks = []
    current_chunk = ""

    for section in sections:
        section = section.strip()
        if not section:
            continue

        # 🔥 DO NOT SPLIT SECTION 11
        if re.match(r'^11\.\s+TOXICOLOGICAL INFORMATION', section):
            if current_chunk:
                chunks.append(current_chunk.strip())
                current_chunk = ""
            chunks.append(section)
            continue

        if len(current_chunk) + len(section) > max_chars:
            if current_chunk:
                chunks.append(current_chunk.strip())

            if len(section) > max_chars:
                subsections = re.split(r'(?=\n[A-Z][A-Za-z\s]+:\s*\n)', section)

                temp_chunk = ""
                for subsec in subsections:
                    if len(temp_chunk) + len(subsec) > max_chars:
                        if temp_chunk:
                            chunks.append(temp_chunk.strip())
                        temp_chunk = subsec
                    else:
                        temp_chunk += "\n" + subsec

                current_chunk = temp_chunk
            else:
                current_chunk = section
        else:
            current_chunk += "\n\n" + section

    if current_chunk:
        chunks.append(current_chunk.strip())

    return chunks

# ---------------- UNIQUE KEY HELPER ----------------
def get_unique_key(output: Dict[str, Any], key: str) -> str:
    """
    Generate unique keys for duplicate entries by appending _2, _3, etc.
    """
    if key not in output:
        return key
    
    counter = 2
    while f"{key}_{counter}" in output:
        counter += 1
    
    return f"{key}_{counter}"

# ---------------- JSON PARSER ----------------
def extract_json_from_response(raw):
    """
    Extract JSON from LLM response, handling markdown code blocks
    """
    try:
        # Try direct JSON parse first
        return json.loads(raw)
    except:
        # Try to extract from markdown code block
        json_match = re.search(r'```(?:json)?\s*(\{.*\})\s*```', raw, re.DOTALL)
        if json_match:
            try:
                return json.loads(json_match.group(1))
            except:
                pass
        
        # Return raw if all parsing fails
        return raw

# ---------------- LLM CALLER ----------------
def call_llm(content, prompt, api_config):
    """
    Call the LLM API with proper error handling
    """
    payload = {
        "model": api_config['model'],
        "temperature": 0,
        "messages": [{"role": "user", "content": prompt.replace("{section_text}", content)}]
    }

    response = requests.post(
        f"{api_config['base_url']}/chat/completions",
        headers=api_config['headers'],
        json=payload,
        timeout=120
    )

    response.raise_for_status()
    return response.json()['choices'][0]['message']['content']

# ---------------- IMPROVED MERGE WITH PROPER NESTING ----------------
def merge_results(results):
    """
    Merge results from multiple chunks while preserving hierarchical structure
    and handling duplicate component names
    """
    final = {}

    for r in results:
        data = r.get("response")
        if not isinstance(data, dict):
            continue
        
        for section_key, section_value in data.items():
            # If section doesn't exist, add it directly
            if section_key not in final:
                final[section_key] = section_value
            else:
                # Section exists - need to merge intelligently
                existing = final[section_key]
                
                # Both are dicts - deep merge
                if isinstance(section_value, dict) and isinstance(existing, dict):
                    # Special handling for "Components" sections
                    if "component" in section_key.lower():
                        # Merge component entries with unique keys
                        for comp_name, comp_data in section_value.items():
                            unique_comp_name = get_unique_key(existing, comp_name)
                            existing[unique_comp_name] = comp_data
                    else:
                        # Regular deep merge for nested structures
                        for key, value in section_value.items():
                            if key not in existing:
                                existing[key] = value
                            else:
                                # Handle nested dict merging
                                if isinstance(value, dict) and isinstance(existing[key], dict):
                                    # 🔥 FIX: merge instead of blindly renaming (important for Product/Components)
                                    for nested_key, nested_value in value.items():
                                        if nested_key not in existing[key]:
                                            existing[key][nested_key] = nested_value
                                        else:
                                            unique_nested_key = get_unique_key(existing[key], nested_key)
                                            existing[key][unique_nested_key] = nested_value
                                else:
                                    # Use unique key for duplicate fields
                                    unique_key = get_unique_key(existing, key)
                                    existing[unique_key] = value
                
                # Both are strings/other - create array or use unique key
                elif not isinstance(section_value, dict):
                    if isinstance(existing, list):
                        if section_value not in existing:
                            existing.append(section_value)
                    else:
                        # Convert to unique key
                        unique_key = get_unique_key(final, section_key)
                        final[unique_key] = section_value

    return final

# ---------------- POST-PROCESSING ----------------
def post_process_json(data):
    """
    Clean up the final JSON structure:
    - Remove empty sections
    - Normalize component names
    - Ensure proper nesting
    """
    if not isinstance(data, dict):
        return data
    
    cleaned = {}
    
    for key, value in data.items():
        # Skip empty dictionaries
        if isinstance(value, dict) and len(value) == 0:
            continue
        
        # Recursively clean nested dicts
        if isinstance(value, dict):
            cleaned_value = post_process_json(value)
            if cleaned_value:  # Only add if not empty after cleaning
                cleaned[key] = cleaned_value
        else:
            cleaned[key] = value
    
    return cleaned

# ---------------- MAIN PIPELINE ----------------
def run_pipeline(config_path='config.json'):
    setup_logger()

    config = json.load(open(config_path))
    api_config = load_api_config()
    prompt = open(config['prompt_path']).read()

    pdf_path = config['input']['pdf_path']
    output_dir = config['output']['directory']

    logger.info("Extracting PDF...")
    raw_text = extract_pdf_text(pdf_path)

    logger.info("Structuring text...")
    structured_text = structure_text(raw_text)

    logger.info("Creating chunks...")
    chunks = create_chunks(structured_text)
    logger.info(f"Created {len(chunks)} chunks")

    results = []

    for i, chunk in enumerate(chunks, 1):
        logger.info(f"Processing chunk {i}/{len(chunks)} ({len(chunk)} chars)")

        try:
            raw = call_llm(chunk, prompt, api_config)
            parsed = extract_json_from_response(raw)

            results.append({"chunk": i, "response": parsed})

        except Exception as e:
            logger.error(f"Chunk {i} failed: {e}")
            # Continue processing other chunks
            continue

    logger.info("Merging results...")
    merged_json = merge_results(results)
    
    logger.info("Post-processing...")
    final_json = post_process_json(merged_json)

    os.makedirs(output_dir, exist_ok=True)
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    path = os.path.join(output_dir, f"final_{timestamp}.json")

    with open(path, "w", encoding="utf-8") as f:
        json.dump(final_json, f, indent=2, ensure_ascii=False)

    logger.info(f"Saved: {path}")
    logger.info(f"Total sections extracted: {len(final_json)}")

# ---------------- ENTRY POINT ----------------
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='Extract structured data from PDF Safety Data Sheets')
    parser.add_argument('--config', default='config.json', help='Path to config file')
    parser.add_argument('--log-level', default='INFO', choices=['DEBUG', 'INFO', 'WARNING', 'ERROR'])
    
    args = parser.parse_args()
    
    setup_logger(args.log_level)
    run_pipeline(args.config)