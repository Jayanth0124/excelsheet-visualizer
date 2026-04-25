import React, { useState } from 'react';
import { FileText, ShieldAlert, AlertTriangle, TrendingUp, Filter, Download } from 'lucide-react';
import ChartEngine from './ChartEngine'; 
import IntelligencePanel from './IntelligencePanel';
import StoryMode from './StoryMode';
import Footer from '../Footer';

export default function DashboardManager({ systemData }) {
  const { raw, schema, intelligence } = systemData;
  const [activeFilter, setActiveFilter] = useState('');
  const [filterColumn, setFilterColumn] = useState(schema.categorical[0] || '');
  const [isStoryMode, setIsStoryMode] = useState(false);

  const filteredData = activeFilter ? raw.filter(row => row[filterColumn] === activeFilter) : raw;
  const filterOptions = filterColumn ? Array.from(new Set(raw.map(row => row[filterColumn]))).filter(Boolean).slice(0, 30) : [];

  const handleExportPDF = () => window.print();

  if (isStoryMode) return <StoryMode intelligence={intelligence} onClose={() => setIsStoryMode(false)} />;

  return (
    <div className="w-full min-h-screen xl:h-screen bg-[#000000] flex flex-col overflow-x-hidden text-white font-sans selection:bg-[#06b6d4]/30">
      
      {/* 1. Global Header (FIXED FOR MOBILE SCALING) */}
      <header className="shrink-0 relative z-50 bg-[#050505] border-b border-[#222] backdrop-blur-lg no-print h-16 sm:h-20 px-4 sm:px-8 flex justify-between items-center shadow-[0_10px_40px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-3 sm:gap-6">
          <div className="w-8 h-8 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center overflow-hidden rounded-md border border-[#333] bg-[#111]">
            <img src="/logo.png" alt="METRICFORGE Logo" className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-bold text-white tracking-tighter leading-none">METRICFORGE</h1>
            <p className="text-[#666] font-mono text-[8px] sm:text-[9px] uppercase tracking-[0.2em] mt-1 sm:mt-2 hidden sm:block truncate">Enterprise Analytics v5.0 Intelligence</p>
          </div>
        </div>
        
        <div className="hidden lg:flex items-center gap-4 h-12">
             <div className="flex items-center border border-[#333] rounded-md px-3 py-1.5 bg-[#0a0a0a] h-full">
               <span className="text-[#666] text-[10px] uppercase tracking-widest mr-3">Vector</span>
               <select className="bg-transparent text-white text-xs outline-none border-none cursor-pointer pr-4 h-full min-w-[120px]">
                 <option value="" className="bg-black">Column</option>
               </select>
               <span className="text-[#444] mx-2 h-full">/</span>
               <select className="bg-transparent text-white text-xs outline-none border-none cursor-pointer h-full min-w-[120px]">
                 <option value="" className="bg-black">Segment</option>
               </select>
             </div>
          </div>

        <div className="flex gap-3 sm:gap-4 items-center shrink-0">
          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-3 sm:px-6 py-2 sm:py-2.5 bg-white text-black hover:bg-[#ccc] transition-colors rounded-md font-mono text-[10px] font-bold uppercase tracking-widest whitespace-nowrap h-10 sm:h-12"
          >
            {/* FIXED: Hiding the text on small mobile screens to prevent horizontal overflow */}
            <Download size={14} /> <span className="hidden sm:inline">Export Report</span>
          </button>
           <div className="hidden md:flex items-center gap-2 ml-2 sm:ml-4">
               <div className="h-2.5 w-2.5 rounded-full bg-[#06b6d4] animate-pulse" />
               <span className="text-[#888] text-[11px] font-mono uppercase tracking-widest">System Online</span>
            </div>
        </div>
      </header>

      {/* 2. Main 3-Pane Body */}
      <div className="flex-1 flex flex-col xl:flex-row xl:overflow-hidden relative">
        
        {/* PANE A: Left Sidebar */}
        <aside className="w-full xl:w-80 shrink-0 bg-[#050505] border-b xl:border-b-0 xl:border-r border-[#222] flex flex-col z-20 xl:overflow-y-auto custom-scrollbar no-print xl:shadow-[10px_0_30px_rgba(0,0,0,0.5)]">
          <div className="p-4 sm:p-6">
            
            <h3 className="text-[#888] text-[10px] font-mono uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-[#222] pb-2">
              <Filter size={12} /> Local Controls
            </h3>
            <div className="space-y-4 mb-8">
              <div className="min-w-0">
                <label className="text-[#555] text-[10px] font-mono uppercase block mb-1.5 truncate">Target Vector</label>
                <select 
                  className="w-full bg-[#0a0a0a] border border-[#333] text-white text-xs rounded-md p-2.5 outline-none focus:border-[#06b6d4] transition-colors appearance-none cursor-pointer truncate pr-8"
                  value={filterColumn} onChange={(e) => { setFilterColumn(e.target.value); setActiveFilter(''); }}
                >
                  {schema.categorical.map(col => <option key={col} value={col}>{col}</option>)}
                </select>
              </div>
              <div className="min-w-0">
                <label className="text-[#555] text-[10px] font-mono uppercase block mb-1.5 truncate">Segment</label>
                <select 
                  className="w-full bg-[#0a0a0a] border border-[#333] text-white text-xs rounded-md p-2.5 outline-none focus:border-[#06b6d4] transition-colors appearance-none cursor-pointer truncate pr-8"
                  value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)}
                >
                  <option value="">All Data</option>
                  {filterOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            </div>

            <h3 className="text-[#888] text-[10px] font-mono uppercase tracking-widest mb-4 border-b border-[#222] pb-2">
              System Metrics
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
              <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-5 shadow-lg overflow-hidden">
                <p className="text-[#666] text-[10px] font-mono uppercase tracking-widest mb-2 truncate">Total Vectors</p>
                <p className="text-3xl font-semibold text-white truncate">{filteredData.length.toLocaleString()}</p>
              </div>
              
              <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-5 shadow-lg overflow-hidden">
                <p className="text-[#666] text-[10px] font-mono uppercase tracking-widest mb-2 truncate">Data Quality</p>
                <div className="flex items-center gap-3 min-w-0">
                  <ShieldAlert className={`shrink-0 ${intelligence.quality?.score > 90 ? "text-[#06b6d4]" : "text-rose-500"}`} size={20} />
                  <p className="text-3xl font-semibold text-white truncate">{intelligence.quality?.score || 0}%</p>
                </div>
              </div>

              <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-5 shadow-lg sm:col-span-2 xl:col-span-1 overflow-hidden">
                <p className="text-[#666] text-[10px] font-mono uppercase tracking-widest mb-2 truncate">ML Forecast ({schema.numeric[0]})</p>
                <div className="flex flex-col gap-2 min-w-0">
                  <div className="flex items-center gap-3">
                    <TrendingUp className={`shrink-0 ${intelligence.forecast?.slope > 0 ? "text-white" : "text-rose-500 transform rotate-180"}`} size={20} />
                    <p className="text-2xl font-semibold text-white truncate">
                      {intelligence.forecast?.slope > 0 ? '+' : ''}{intelligence.forecast?.slope?.toFixed(2) || 0}
                    </p>
                  </div>
                  <p className="text-[#555] text-[10px] font-mono uppercase truncate">Next: {intelligence.forecast?.nextPeriods?.[0]?.forecastValue || 'N/A'}</p>
                </div>
              </div>
            </div>

          </div>
        </aside>

        {/* PANE B: Center Canvas */}
        <main className="flex-1 bg-[#000] xl:overflow-y-auto custom-scrollbar relative z-10 flex flex-col">
          <div className="p-4 sm:p-6 lg:p-8 flex-1">
            <div className="max-w-7xl mx-auto h-full flex flex-col">
              <div className="flex justify-between items-center mb-6 shrink-0 mt-4 xl:mt-0">
                <h2 className="text-white text-xl font-medium tracking-wide">Telemetry Visualization</h2>
                <span className="text-[#444] text-[10px] font-mono uppercase tracking-widest hidden sm:block">Live Render</span>
              </div>
              
              <div className="flex-1 w-full min-h-0 pb-12">
                <ChartEngine data={filteredData} schema={schema} />
              </div>
            </div>
          </div>
        </main>

        {/* PANE C: Right Sidebar */}
        <IntelligencePanel systemData={systemData} />

      </div>

      <Footer />

    </div>
  );
}