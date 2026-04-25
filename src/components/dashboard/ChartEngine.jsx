import React from 'react';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ComposedChart, Line 
} from 'recharts';
import { TrendingUp } from 'lucide-react';

const COLORS = ['#06b6d4', '#3b82f6', '#8b5cf6', '#6366f1', '#0ea5e9'];

const truncateText = (text, maxLength = 12) => {
  if (typeof text !== 'string') return text;
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#050505]/95 backdrop-blur-md border border-[#333] p-4 shadow-[0_0_30px_rgba(0,0,0,0.8)] rounded-lg min-w-[200px] z-[100]">
        <p className="text-[#888] text-[10px] mb-3 font-mono uppercase tracking-widest pb-2 border-b border-[#222]">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between text-sm font-medium text-white my-2 gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: entry.color }} />
              <span className="text-[#aaa] text-xs capitalize truncate max-w-[150px]">{entry.name}</span> 
            </div>
            <span className="font-mono text-[#fff]">{typeof entry.value === 'number' ? entry.value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function ChartEngine({ data, schema }) {
  if (!data || data.length === 0) return <div className="text-white p-8 font-mono text-sm">No data available for visualization.</div>;

  const primaryCategory = schema.categorical[0] || schema.temporal[0] || 'id';
  const primaryMetric = schema.numeric[0];
  const secondaryMetric = schema.numeric[1];
  const timeMetric = schema.temporal[0] || primaryCategory;

  const pieDataMap = {};
  data.forEach(row => {
    const rawKey = row[primaryCategory] || 'Unknown';
    pieDataMap[rawKey] = (pieDataMap[rawKey] || 0) + (Number(row[primaryMetric]) || 1);
  });
  
  const totalValue = Object.values(pieDataMap).reduce((acc, val) => acc + val, 0);

  const pieData = Object.keys(pieDataMap)
    .map(key => ({ 
      name: key, 
      value: pieDataMap[key],
      percentage: ((pieDataMap[key] / totalValue) * 100).toFixed(1)
    }))
    .sort((a, b) => b.value - a.value).slice(0, 6);

  const trendData = data.slice(-50).map(row => ({
    ...row,
    [primaryMetric]: Number(row[primaryMetric]) || 0,
    ...(secondaryMetric ? { [secondaryMetric]: Number(row[secondaryMetric]) || 0 } : {})
  }));

  return (
    <div className="flex flex-col gap-6 sm:gap-8 w-full h-full pb-4">
      
      {/* Top Row: Main Trend Area Chart */}
      <div className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 sm:p-6 flex flex-col shadow-2xl relative overflow-hidden group min-h-[380px]">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#06b6d4] to-transparent opacity-50" />
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-white font-medium tracking-wide">Volume Trajectory</h3>
            <p className="text-[#666] text-[10px] font-mono uppercase tracking-widest mt-1">{primaryMetric} over {timeMetric}</p>
          </div>
        </div>
        <div className="flex-1 w-full relative min-h-[250px]">
          <div className="absolute inset-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorPrimary" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis dataKey={timeMetric} stroke="#555" fontSize={10} tickLine={false} axisLine={false} dy={15} minTickGap={30} />
                <YAxis stroke="#555" fontSize={10} tickLine={false} axisLine={false} dx={-10} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#333', strokeWidth: 1, strokeDasharray: '4 4' }} />
                <Area type="monotone" dataKey={primaryMetric} stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorPrimary)" activeDot={{ r: 6, fill: '#06b6d4', stroke: '#000', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid: 2-Column Desktop, 1-Column Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        
        {/* ROW 1, COL 1: Distribution Bar */}
        <div className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 sm:p-6 flex flex-col shadow-xl min-h-[380px] overflow-hidden lg:col-span-1">
          <h3 className="text-[#888] text-[10px] font-mono uppercase tracking-widest mb-4 sm:mb-6 border-b border-[#222] pb-4 truncate">Distribution by {primaryCategory}</h3>
          <div className="flex-1 w-full relative min-h-[250px]">
            <div className="absolute inset-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData.slice(0, 10)} margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey={primaryCategory} stroke="#555" fontSize={10} tickLine={false} axisLine={false} dy={15} tickFormatter={(val) => truncateText(val, 10)} />
                  <YAxis stroke="#555" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(0)}k` : val} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#111' }} />
                  <Bar dataKey={primaryMetric} fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ROW 1, COL 2: Correlation Overlay */}
        {secondaryMetric ? (
          <div className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 sm:p-6 flex flex-col shadow-xl min-h-[380px] overflow-hidden lg:col-span-1">
            <h3 className="text-[#888] text-[10px] font-mono uppercase tracking-widest mb-4 sm:mb-6 border-b border-[#222] pb-4 truncate">Correlation Overlay</h3>
            <div className="flex-1 w-full relative min-h-[250px]">
              <div className="absolute inset-0">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={trendData.slice(0, 15)} margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                    <XAxis dataKey={primaryCategory} stroke="#555" fontSize={10} tickLine={false} axisLine={false} dy={15} tickFormatter={(val) => truncateText(val, 10)} />
                    <YAxis stroke="#555" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey={primaryMetric} fill="#222" radius={[2, 2, 0, 0]} maxBarSize={30} />
                    <Line type="monotone" dataKey={secondaryMetric} stroke="#0ea5e9" strokeWidth={2} dot={{ r: 3, fill: '#0ea5e9' }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 sm:p-6 flex flex-col shadow-xl min-h-[380px] items-center justify-center text-[#555] text-xs font-mono lg:col-span-1">
             <TrendingUp size={32} className="mb-4 text-[#333]"/>
             Structural variance model pending numeric dimension upload.
          </div>
        )}

        {/* ROW 2 (FULL WIDTH): Composition Donut */}
        <div className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 sm:p-6 flex flex-col shadow-xl min-h-[380px] lg:col-span-2 overflow-hidden relative group">
           <div className="absolute inset-0 bg-[#070707] transition-opacity duration-500 opacity-0 group-hover:opacity-100" />
          <h3 className="text-[#888] text-[10px] font-mono uppercase tracking-widest mb-4 sm:mb-6 border-b border-[#222] pb-4 truncate relative z-10">Market Share Composition</h3>
          <div className="flex-1 w-full flex flex-col md:flex-row items-center relative z-10 min-h-0 gap-6 sm:gap-8">
            
            {/* FIXED FOR MOBILE: Using percentages for radius so it fluidly adapts to screen width */}
            <div className="w-full md:w-1/2 h-[220px] sm:h-[250px] md:h-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius="50%" outerRadius="80%" paddingAngle={3} dataKey="value" stroke="none">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* The Unified List Legend Area */}
            <div className="w-full md:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-6 sm:gap-y-4 md:pr-4 pb-2 md:pb-0 h-full content-center">
              {pieData.map((entry, index) => (
                <div key={index} className="flex justify-between items-center gap-3 bg-[#111] p-2.5 sm:p-3 rounded-lg border border-[#222]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="text-[#ccc] text-xs font-medium truncate" title={entry.name}>{entry.name}</span>
                    </div>
                    <span className="font-mono text-[#06b6d4] text-[11px] shrink-0 font-bold">{entry.percentage}%</span>
                </div>
              ))}
            </div>
            
          </div>
        </div>

      </div>
    </div>
  );
}