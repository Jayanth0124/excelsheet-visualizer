import * as XLSX from 'xlsx';

export class AdvancedAnalytics {
  static async processMultipleFiles(files) {
    let combinedData = [];
    
    for (let i = 0; i < files.length; i++) {
      const fileData = await this.readFile(files[i]);
      combinedData = [...combinedData, ...fileData];
    }
    
    return this.runEngine(combinedData);
  }

  static readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const workbook = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          resolve(XLSX.utils.sheet_to_json(firstSheet));
        } catch (error) { reject(error); }
      };
      reader.readAsArrayBuffer(file);
    });
  }

  static runEngine(data) {
    if (!data || data.length === 0) return null;

    // 1. Intelligent Schema Detection
    const schema = this.detectSchema(data);
    
    // 2. Normalize Data (Clean dates, parse numbers)
    const normalizedData = this.normalizeData(data, schema);

    // 3. Generate KPIs & Math
    const kpis = this.calculateKPIs(normalizedData, schema);

    // 4. Generate Rule-Based Insights
    const insights = this.generateInsights(normalizedData, schema, kpis);

    return { raw: normalizedData, schema, kpis, insights };
  }

  static detectSchema(data) {
    const headers = Object.keys(data[0]);
    const schema = { numeric: [], categorical: [], temporal: [] };

    headers.forEach(header => {
      let numCount = 0, dateCount = 0, catCount = 0;
      const sampleSize = Math.min(data.length, 50);

      for (let i = 0; i < sampleSize; i++) {
        const val = data[i][header];
        if (val === null || val === undefined || val === '') continue;
        
        if (!isNaN(Number(val))) numCount++;
        else if (isNaN(Number(val)) && !isNaN(Date.parse(val))) dateCount++;
        else catCount++;
      }

      const totalValid = numCount + dateCount + catCount;
      if (totalValid === 0) return;

      if (numCount / totalValid > 0.6) schema.numeric.push(header);
      else if (dateCount / totalValid > 0.6) schema.temporal.push(header);
      else schema.categorical.push(header);
    });

    return schema;
  }

  static normalizeData(data, schema) {
    return data.map(row => {
      const cleanRow = { ...row };
      schema.numeric.forEach(col => {
        cleanRow[col] = Number(row[col]) || 0;
      });
      schema.temporal.forEach(col => {
        cleanRow[col] = new Date(row[col]).toISOString().split('T')[0]; // YYYY-MM-DD
      });
      return cleanRow;
    });
  }

  static calculateKPIs(data, schema) {
    const kpis = {
      totalRecords: data.length,
      primarySum: 0,
      primaryAvg: 0,
      topCategory: { name: 'N/A', value: 'N/A' },
      trend: { direction: 'neutral', percentage: 0 },
      sparkline: []
    };

    if (schema.numeric.length > 0) {
      const mainCol = schema.numeric[0];
      const total = data.reduce((sum, row) => sum + row[mainCol], 0);
      kpis.primarySum = total;
      kpis.primaryAvg = total / data.length;

      // Generate Sparkline Data (last 10 data points)
      kpis.sparkline = data.slice(-10).map((row, i) => ({ 
        index: i, 
        value: row[mainCol] 
      }));

      // Calculate pseudo-trend based on first half vs second half
      const half = Math.floor(data.length / 2);
      const firstHalfSum = data.slice(0, half).reduce((sum, row) => sum + row[mainCol], 0);
      const secondHalfSum = data.slice(half).reduce((sum, row) => sum + row[mainCol], 0);
      
      if (firstHalfSum > 0) {
        const growth = ((secondHalfSum - firstHalfSum) / firstHalfSum) * 100;
        kpis.trend = {
          direction: growth > 0 ? 'up' : 'down',
          percentage: Math.abs(growth).toFixed(1)
        };
      }
    }

    if (schema.categorical.length > 0) {
      const mainCat = schema.categorical[0];
      const counts = {};
      data.forEach(row => {
        const val = row[mainCat];
        counts[val] = (counts[val] || 0) + 1;
      });
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      if (top) kpis.topCategory = { name: mainCat, value: top[0], count: top[1] };
    }

    return kpis;
  }

  static generateInsights(data, schema, kpis) {
    const insights = [];
    
    insights.push(`Analyzed ${kpis.totalRecords.toLocaleString()} records across ${schema.numeric.length + schema.categorical.length} dimensions.`);
    
    if (kpis.trend.percentage > 0) {
      const word = kpis.trend.direction === 'up' ? 'increased' : 'decreased';
      insights.push(`Overall volume has ${word} by ${kpis.trend.percentage}% in the recent reporting period.`);
    }

    if (kpis.topCategory.value !== 'N/A') {
      insights.push(`The dominant segment in ${kpis.topCategory.name} is "${kpis.topCategory.value}", representing ${((kpis.topCategory.count / data.length) * 100).toFixed(1)}% of total dataset.`);
    }

    if (schema.numeric.length >= 2) {
      insights.push(`Detected multiple quantitative metrics. Correlation modeling available between ${schema.numeric[0]} and ${schema.numeric[1]}.`);
    }

    return insights;
  }
}