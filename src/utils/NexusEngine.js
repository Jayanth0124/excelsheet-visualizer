import * as XLSX from 'xlsx';

export class NexusEngine {
  static async processMultipleFiles(files) {
    const rawDatasets = [];
    
    for (let i = 0; i < files.length; i++) {
      const data = await this.readFile(files[i]);
      rawDatasets.push(data);
    }

    // 3. DATA RELATIONSHIP ENGINE (Auto-Join)
    const mergedData = this.autoJoinDatasets(rawDatasets);
    const schema = this.detectSchema(mergedData);
    
    // Process Intelligence
    const mainMetric = schema.numeric[0];
    const anomalies = this.detectAnomalies(mergedData, mainMetric);
    const forecast = this.generateForecast(mergedData, mainMetric);
    const quality = this.assessDataQuality(mergedData, schema);
    const insights = this.generateInsights(mergedData, schema, anomalies, forecast);

    return { 
      raw: mergedData, 
      schema, 
      intelligence: { anomalies, forecast, quality, insights } 
    };
  }

  static readFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const workbook = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
        resolve(XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]));
      };
      reader.readAsArrayBuffer(file);
    });
  }

  // AUTO-JOIN LOGIC (Inner/Left Join based on common headers)
  static autoJoinDatasets(datasets) {
    if (datasets.length === 1) return datasets[0];

    let baseDataset = datasets[0];
    
    for (let i = 1; i < datasets.length; i++) {
      const current = datasets[i];
      const baseHeaders = Object.keys(baseDataset[0] || {});
      const currHeaders = Object.keys(current[0] || {});
      
      // Find common column (Prefer 'id', 'key', or 'date')
      const commonCols = baseHeaders.filter(h => currHeaders.includes(h));
      const joinKey = commonCols.find(c => /id|key|date/i.test(c)) || commonCols[0];

      if (joinKey) {
        const lookup = new Map();
        current.forEach(row => lookup.set(row[joinKey], row));
        baseDataset = baseDataset.map(row => ({ ...row, ...(lookup.get(row[joinKey]) || {}) }));
      }
    }
    return baseDataset;
  }

  static detectSchema(data) {
    const headers = Object.keys(data[0] || {});
    const schema = { numeric: [], categorical: [], temporal: [] };

    headers.forEach(h => {
      const sample = data.find(row => row[h] !== undefined && row[h] !== null)?.[h];
      if (typeof sample === 'number' || !isNaN(Number(sample))) schema.numeric.push(h);
      else if (isNaN(Number(sample)) && !isNaN(Date.parse(sample))) schema.temporal.push(h);
      else schema.categorical.push(h);
    });
    return schema;
  }

  // 15. DATA QUALITY SCORE
  static assessDataQuality(data, schema) {
    let missing = 0, total = 0;
    data.forEach(row => {
      [...schema.numeric, ...schema.categorical].forEach(col => {
        total++;
        if (row[col] == null || row[col] === '') missing++;
      });
    });
    return { score: Math.max(0, 100 - ((missing / total) * 100)).toFixed(1) };
  }

  // 8. ANOMALY DETECTION (Standard Deviation)
  static detectAnomalies(data, targetColumn) {
    if (!targetColumn) return [];
    const values = data.map(d => Number(d[targetColumn])).filter(v => !isNaN(v));
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const stdDev = Math.sqrt(values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length);

    return data.map((row, i) => {
      const val = Number(row[targetColumn]);
      if (Math.abs(val - mean) > stdDev * 2) return { index: i, value: val, isAnomaly: true };
      return null;
    }).filter(Boolean);
  }

  // 7. TIME INTELLIGENCE & FORECASTING (Linear Regression ML)
  static generateForecast(data, numCol) {
    if (!numCol || data.length < 5) return null;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    const n = data.length;
    
    data.forEach((row, i) => {
      const y = Number(row[numCol]) || 0;
      sumX += i; sumY += y; sumXY += i * y; sumXX += i * i;
    });

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // Predict next 3 periods
    const predictions = [];
    for (let i = n; i < n + 3; i++) {
      predictions.push({ index: i, forecastValue: (slope * i + intercept).toFixed(2) });
    }
    return { slope, intercept, nextPeriods: predictions };
  }

  static generateInsights(data, schema, anomalies, forecast) {
    const mainNum = schema.numeric[0];
    const insights = [];
    
    if (data.length > 0) insights.push(`System integrated ${data.length.toLocaleString()} telemetry vectors across ${schema.numeric.length + schema.categorical.length} dimensions.`);
    if (anomalies.length > 0) insights.push(`CRITICAL: Detected ${anomalies.length} extreme variances in [${mainNum}] deviating beyond normal statistical probability.`);
    if (forecast && forecast.slope !== 0) {
      const direction = forecast.slope > 0 ? 'upward' : 'downward';
      insights.push(`Predictive ML Modeling indicates an ${direction} trajectory for [${mainNum}] in the upcoming operational cycles.`);
    }
    return insights;
  }
}