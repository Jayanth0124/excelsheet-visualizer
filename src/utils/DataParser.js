import * as XLSX from 'xlsx';

export class DataParser {
  static async processFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(firstSheet);
          
          if (!jsonData.length) throw new Error("Spreadsheet is empty");
          
          const analyzedData = this.analyzeSchema(jsonData);
          resolve(analyzedData);
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    });
  }

  static analyzeSchema(data) {
    const headers = Object.keys(data[0]);
    const metrics = { numeric: [], categorical: [], dates: [] };
    
    // Intelligent type detection
    headers.forEach(header => {
      const sample = data[0][header];
      if (typeof sample === 'number' || !isNaN(parseFloat(sample))) {
        metrics.numeric.push(header);
      } else if (!isNaN(Date.parse(sample))) {
        metrics.dates.push(header);
      } else {
        metrics.categorical.push(header);
      }
    });

    // Generate heavy aggregations for the dashboard
    const aggregations = this.generateAggregations(data, metrics);

    return { raw: data, metrics, aggregations };
  }

  static generateAggregations(data, metrics) {
    const primaryNumberCol = metrics.numeric[0];
    const totalSum = data.reduce((sum, row) => sum + (parseFloat(row[primaryNumberCol]) || 0), 0);
    
    return {
      totalRecords: data.length,
      primarySum: totalSum.toFixed(2),
      primaryMetricName: primaryNumberCol || "Volume",
      // You can expand this to hundreds of lines of statistical analysis (standard deviation, moving averages, etc.)
    };
  }
}