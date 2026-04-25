import React from 'react';
import { motion } from 'framer-motion';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Area, AreaChart 
} from 'recharts';
import { Activity, TrendingUp, Users, Database, Zap } from 'lucide-react';

const KpiCard = ({ title, value, icon: Icon, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="bg-surface/40 backdrop-blur-md border border-white/5 p-6 rounded-2xl relative overflow-hidden group"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    <div className="flex justify-between items-start mb-4 relative z-10">
      <h4 className="text-gray-400 text-sm font-medium">{title}</h4>
      <div className="p-2 bg-white/5 rounded-lg text-primary">
        <Icon className="w-4 h-4" />
      </div>
    </div>
    <div className="text-3xl font-bold text-white relative z-10">{value}</div>
  </motion.div>
);

export default function Dashboard({ data }) {
  const { raw, schema, kpis, insights } = data;
  const xAxisKey = schema.categoricalCols[0] || schema.dateCols[0] || 'id';
  const mainNumKey = schema.numericCols[0];
  const secNumKey = schema.numericCols[1] || mainNumKey;

  // Take top 20 records for clean charting
  const chartData = raw.slice(0, 20);

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">System Overview</h1>
          <p className="text-gray-400 mt-1">Real-time telemetry and schema mapping.</p>
        </div>
        <button className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors border border-white/5">
          Export Report
        </button>
      </motion.div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Vectors Processed" value={kpis.totalRecords.toLocaleString()} icon={Database} delay={0.1} />
        {kpis.primaryMetric && (
          <KpiCard title={kpis.primaryMetric.label} value={kpis.primaryMetric.value} icon={Activity} delay={0.2} />
        )}
        {kpis.topCategory && (
          <KpiCard title={kpis.topCategory.label} value={kpis.topCategory.value} icon={Users} delay={0.3} />
        )}
        <KpiCard title="System Status" value="Optimal" icon={Zap} delay={0.4} />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Area Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="lg:col-span-2 bg-surface/40 backdrop-blur-md border border-white/5 p-6 rounded-2xl"
        >
          <h3 className="text-white font-medium mb-6 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" /> Volume Analysis ({mainNumKey})
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorMain" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey={xAxisKey} stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #ffffff10', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#3b82f6' }}
                />
                <Area type="monotone" dataKey={mainNumKey} stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorMain)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* AI Insights Panel */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}
          className="bg-surface/40 backdrop-blur-md border border-white/5 p-6 rounded-2xl flex flex-col"
        >
          <h3 className="text-white font-medium mb-6">Engine Insights</h3>
          <div className="flex-1 space-y-4">
            {insights.map((insight, idx) => (
              <div key={idx} className="p-4 bg-white/5 rounded-xl border border-white/5 flex gap-3">
                <div className="w-2 h-2 rounded-full bg-primaryGlow mt-2 shrink-0" />
                <p className="text-sm text-gray-300 leading-relaxed">{insight}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}