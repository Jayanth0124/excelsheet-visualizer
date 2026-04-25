export const analyzeDataset = (data) => {
  if (!data || data.length === 0) throw new Error("Dataset is empty");

  const headers = Object.keys(data[0]);
  const columnTypes = {};
  const numericCols = [];
  const categoricalCols = [];
  const dateCols = [];

  // 1. Auto-detect schemas & types based on a sample of the first 10 rows
  const sampleSize = Math.min(data.length, 10);
  headers.forEach(header => {
    let numCount = 0, dateCount = 0, strCount = 0;
    for (let i = 0; i < sampleSize; i++) {
      const val = data[i][header];
      if (!val) continue;
      if (!isNaN(val)) numCount++;
      else if (!isNaN(Date.parse(val))) dateCount++;
      else strCount++;
    }

    if (numCount > sampleSize * 0.5) {
      columnTypes[header] = 'numeric';
      numericCols.push(header);
    } else if (dateCount > sampleSize * 0.5) {
      columnTypes[header] = 'date';
      dateCols.push(header);
    } else {
      columnTypes[header] = 'categorical';
      categoricalCols.push(header);
    }
  });

  // 2. Normalize Data (convert strings to numbers where applicable)
  const normalizedData = data.map(row => {
    const newRow = { ...row };
    numericCols.forEach(col => {
      newRow[col] = parseFloat(row[col]) || 0;
    });
    return newRow;
  });

  // 3. Generate Dynamic KPIs
  const kpis = {
    totalRecords: normalizedData.length,
    primaryMetric: null,
    averages: {},
    topCategory: null,
  };

  // Find the most significant numeric column (highest variance/sum)
  if (numericCols.length > 0) {
    const mainNumCol = numericCols[0]; // Simplified: taking first numeric
    const sum = normalizedData.reduce((acc, curr) => acc + curr[mainNumCol], 0);
    kpis.primaryMetric = { label: `Total ${mainNumCol}`, value: sum.toLocaleString() };
    kpis.averages[mainNumCol] = (sum / normalizedData.length).toFixed(2);
  }

  // Find top category
  if (categoricalCols.length > 0) {
    const mainCatCol = categoricalCols[0];
    const frequency = {};
    normalizedData.forEach(row => {
      frequency[row[mainCatCol]] = (frequency[row[mainCatCol]] || 0) + 1;
    });
    const topCat = Object.keys(frequency).reduce((a, b) => frequency[a] > frequency[b] ? a : b);
    kpis.topCategory = { label: `Top ${mainCatCol}`, value: topCat };
  }

  // 4. Generate AI-like Insights
  const insights = [
    `Detected ${numericCols.length} numerical metrics and ${categoricalCols.length} categories.`,
    kpis.topCategory ? `${kpis.topCategory.value} is the most frequent ${categoricalCols[0]}.` : "No distinct categories detected.",
    `Dataset contains ${kpis.totalRecords.toLocaleString()} fully parsed records.`
  ];

  return {
    raw: normalizedData,
    schema: { numericCols, categoricalCols, dateCols },
    kpis,
    insights
  };
};