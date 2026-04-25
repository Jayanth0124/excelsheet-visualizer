import React, { useState } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import ChartEngine from './ChartEngine';
import { NexusIntelligence } from '../../utils/NexusIntelligence';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

const ResponsiveGridLayout = WidthProvider(Responsive);

export default function WorkspaceGrid({ systemData }) {
  const { raw, schema, kpis } = systemData;
  
  // Run our new Intelligence Engine
  const quality = NexusIntelligence.assessDataQuality(raw, schema);
  const anomalies = NexusIntelligence.detectAnomalies(raw, schema.numeric[0]);
  const aiInsights = NexusIntelligence.generateHumanInsights(raw, schema);

  // Auto-generate layout based on available data
  const defaultLayout = [
    { i: 'kpi-quality', x: 0, y: 0, w: 3, h: 2 },
    { i: 'kpi-primary', x: 3, y: 0, w: 3, h: 2 },
    { i: 'kpi-anomalies', x: 6, y: 0, w: 3, h: 2 },
    { i: 'kpi-trend', x: 9, y: 0, w: 3, h: 2 },
    { i: 'chart-main', x: 0, y: 2, w: 8, h: 4 },
    { i: 'ai-insights', x: 8, y: 2, w: 4, h: 4 },
  ];

  return (
    <div className="w-full bg-black min-h-screen pt-8">
      <div className="flex justify-between items-center px-8 mb-6">
        <h2 className="text-white text-xs font-mono uppercase tracking-widest text-[#888]">Interactive Workspace — Drag to Reposition</h2>
      </div>

      <ResponsiveGridLayout
        className="layout"
        layouts={{ lg: defaultLayout }}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
        cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
        rowHeight={100}
        draggableHandle=".drag-handle"
        margin={[24, 24]}
      >
        {/* WIDGET: DATA QUALITY */}
        <div key="kpi-quality" className="premium-card rounded-xl flex flex-col justify-between p-6">
          <div className="drag-handle cursor-move w-full h-4 bg-[#111] hover:bg-[#333] transition-colors rounded mb-4" />
          <p className="text-[#666] text-xs font-mono uppercase tracking-widest">System Integrity</p>
          <div className="flex items-center gap-4">
            <ShieldCheck className={quality.validityScore > 90 ? "text-emerald-500" : "text-rose-500"} size={32} />
            <p className="text-4xl font-semibold text-white">{quality.validityScore}%</p>
          </div>
        </div>

        {/* WIDGET: ANOMALIES */}
        <div key="kpi-anomalies" className="premium-card rounded-xl flex flex-col justify-between p-6">
           <div className="drag-handle cursor-move w-full h-4 bg-[#111] hover:bg-[#333] transition-colors rounded mb-4" />
           <p className="text-[#666] text-xs font-mono uppercase tracking-widest">Detected Anomalies</p>
           <div className="flex items-center gap-4">
             <AlertTriangle className={anomalies.length > 0 ? "text-rose-500" : "text-[#444]"} size={32} />
             <p className="text-4xl font-semibold text-white">{anomalies.length}</p>
           </div>
        </div>

        {/* WIDGET: PRIMARY KPI */}
        <div key="kpi-primary" className="premium-card rounded-xl flex flex-col justify-between p-6">
          <div className="drag-handle cursor-move w-full h-4 bg-[#111] hover:bg-[#333] transition-colors rounded mb-4" />
          <p className="text-[#666] text-xs font-mono uppercase tracking-widest">{schema.numeric[0]} Volume</p>
          <p className="text-4xl font-semibold text-white">{kpis.primarySum.toLocaleString()}</p>
        </div>

        {/* WIDGET: TREND */}
        <div key="kpi-trend" className="premium-card rounded-xl flex flex-col justify-between p-6">
          <div className="drag-handle cursor-move w-full h-4 bg-[#111] hover:bg-[#333] transition-colors rounded mb-4" />
          <p className="text-[#666] text-xs font-mono uppercase tracking-widest">Delta (Δ)</p>
          <p className="text-4xl font-semibold text-white">{kpis.trend.percentage}%</p>
        </div>

        {/* WIDGET: MAIN CHART ENGINE */}
        <div key="chart-main" className="premium-card rounded-xl flex flex-col p-6">
           <div className="drag-handle cursor-move w-full h-4 bg-[#111] hover:bg-[#333] transition-colors rounded mb-4" />
           <div className="flex-1 overflow-hidden pointer-events-auto">
              <ChartEngine data={raw} schema={schema} anomalies={anomalies} />
           </div>
        </div>

        {/* WIDGET: AI INTERPRETER */}
        <div key="ai-insights" className="premium-card rounded-xl flex flex-col p-6 overflow-y-auto">
           <div className="drag-handle cursor-move w-full h-4 bg-[#111] hover:bg-[#333] transition-colors rounded mb-4 shrink-0" />
           <h3 className="text-[#666] text-xs font-mono uppercase tracking-widest mb-6 border-b border-[#222] pb-4">Nexus Intelligence AI</h3>
           <div className="space-y-4">
             {aiInsights.map((insight, idx) => (
               <p key={idx} className={`text-sm leading-relaxed pb-3 border-b border-[#1a1a1a] last:border-0 ${insight.includes('CRITICAL') ? 'text-rose-400' : 'text-[#ccc]'}`}>
                 {insight}
               </p>
             ))}
           </div>
        </div>

      </ResponsiveGridLayout>
    </div>
  );
}