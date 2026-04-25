import React from 'react';
import { motion } from 'framer-motion';

export default function DashboardCore({ data }) {
  const { aggregations } = data;

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="w-full max-w-[1600px] mx-auto p-8 space-y-8"
    >
      <header className="flex justify-between items-end mb-10 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight mb-2">Command Center</h1>
          <p className="text-gray-400">Real-time enterprise telemetry</p>
        </div>
        <button className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
          Export Intelligence
        </button>
      </header>

      {/* KPI Grid Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-gray-400 text-sm font-medium mb-2">Total Vectors Analyzed</p>
          <p className="text-4xl font-bold text-white">{aggregations.totalRecords.toLocaleString()}</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-gray-400 text-sm font-medium mb-2">Primary Metric ({aggregations.primaryMetricName})</p>
          <p className="text-4xl font-bold text-blue-400">{aggregations.primarySum}</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-gray-400 text-sm font-medium mb-2">System Status</p>
          <p className="text-4xl font-bold text-emerald-400 flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></span>
            Optimal
          </p>
        </div>
      </div>

      {/* Here is where you would place your massive TrendChart.jsx component */}
      <div className="glass-panel p-8 rounded-2xl h-[500px] flex items-center justify-center">
        <p className="text-gray-500">[ Interactive Recharts Area ]</p>
      </div>
    </motion.div>
  );
}