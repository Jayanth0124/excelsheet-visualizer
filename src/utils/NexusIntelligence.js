export class NexusIntelligence {
  
  // 15. DATA QUALITY SCORE
  static assessDataQuality(data, schema) {
    let totalCells = 0;
    let missingCells = 0;
    let duplicateRows = 0;

    const rowHashes = new Set();

    data.forEach(row => {
      const rowHash = JSON.stringify(row);
      if (rowHashes.has(rowHash)) duplicateRows++;
      rowHashes.add(rowHash);

      [...schema.numeric, ...schema.categorical, ...schema.temporal].forEach(col => {
        totalCells++;
        if (row[col] === null || row[col] === undefined || row[col] === '') {
          missingCells++;
        }
      });
    });

    const missingPct = (missingCells / totalCells) * 100;
    const dupPct = (duplicateRows / data.length) * 100;
    const validityScore = Math.max(0, 100 - missingPct - (dupPct * 0.5)).toFixed(1);

    return { validityScore, missingPct: missingPct.toFixed(1), dupPct: dupPct.toFixed(1) };
  }

  // 8. ANOMALY DETECTION (Standard Deviation Logic)
  static detectAnomalies(data, targetColumn) {
    const values = data.map(d => parseFloat(d[targetColumn])).filter(v => !isNaN(v));
    if (values.length < 3) return [];

    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);

    const anomalies = [];
    data.forEach((row, index) => {
      const val = parseFloat(row[targetColumn]);
      if (!isNaN(val)) {
        // Flag if value is > 2 standard deviations from the mean
        if (Math.abs(val - mean) > stdDev * 2) {
          anomalies.push({
            index,
            value: val,
            type: val > mean ? 'SPIKE' : 'DROP',
            deviation: ((Math.abs(val - mean) / stdDev)).toFixed(1) + 'σ'
          });
        }
      }
    });

    return anomalies;
  }

  // 1 & 7. AI INTERPRETER & TIME INTELLIGENCE
  static generateHumanInsights(data, schema) {
    const insights = [];
    const mainNum = schema.numeric[0];
    const timeCol = schema.temporal[0];

    if (!mainNum) return ["Insufficient numerical telemetry for AI interpretation."];

    // Auto-detect trends
    const anomalies = this.detectAnomalies(data, mainNum);
    if (anomalies.length > 0) {
      insights.push(`CRITICAL: Detected ${anomalies.length} structural anomalies in ${mainNum}. Highest spike recorded at index ${anomalies[0].index} (${anomalies[0].deviation} variance).`);
    }

    if (timeCol) {
      // Sort chronologically
      const sorted = [...data].sort((a, b) => new Date(a[timeCol]) - new Date(b[timeCol]));
      const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
      const secondHalf = sorted.slice(Math.floor(sorted.length / 2));

      const sum1 = firstHalf.reduce((acc, r) => acc + (r[mainNum] || 0), 0);
      const sum2 = secondHalf.reduce((acc, r) => acc + (r[mainNum] || 0), 0);
      
      const growth = sum1 === 0 ? 0 : (((sum2 - sum1) / sum1) * 100);
      const direction = growth > 0 ? "expanded" : "contracted";
      
      insights.push(`Temporal Analysis: ${mainNum} volume has ${direction} by ${Math.abs(growth).toFixed(1)}% in the latter half of the reporting period.`);
    }

    // Category drivers
    if (schema.categorical[0]) {
      const cat = schema.categorical[0];
      const distribution = {};
      data.forEach(row => {
         distribution[row[cat]] = (distribution[row[cat]] || 0) + (row[mainNum] || 1);
      });
      const topCat = Object.entries(distribution).sort((a, b) => b[1] - a[1])[0];
      insights.push(`Driver Identity: Sector "${topCat[0]}" is the primary aggregate driver for ${mainNum}.`);
    }

    return insights;
  }
}