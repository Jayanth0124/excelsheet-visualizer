import React from 'react';
import { motion } from 'framer-motion';
import { FileSpreadsheet, Cpu, AlertCircle, CheckCircle2, Info, Database } from 'lucide-react';

export default function IntelligencePanel({ systemData }) {
  const { raw, schema, intelligence } = systemData;
  const { quality, anomalies, insights } = intelligence;

  const excelSummary = `The uploaded dataset contains ${raw.length.toLocaleString()} rows and ${
    schema.numeric.length + schema.categorical.length + schema.temporal.length
  } total columns. The engine has classified ${schema.numeric.length} columns as quantitative metrics, ${
    schema.categorical.length
  } as categorical dimensions, and ${schema.temporal.length} as temporal (time-based) vectors.`;

  return (
    <div className="w-full xl:w-96 bg-[#050505] xl:border-l border-[#222] xl:h-full flex flex-col z-20 shrink-0 xl:shadow-[-10px_0_30px_rgba(0,0,0,0.5)] border-t xl:border-t-0 mt-8 xl:mt-0">
      
      <div className="p-6 border-b border-[#222] sticky top-0 bg-[#050505]/95 backdrop-blur z-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-[#111] rounded-md border border-[#333]">
            <Cpu size={16} className="text-[#06b6d4]" />
          </div>
          <h2 className="text-white font-semibold tracking-wide">MetricForge AI</h2>
        </div>
        <p className="text-[#666] text-xs font-mono uppercase tracking-widest leading-relaxed">
          Automated Excel Interpretation
        </p>
      </div>

      <div className="p-6 space-y-8 flex-1 overflow-x-hidden">
        
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h3 className="text-[#888] text-[10px] font-mono uppercase tracking-widest mb-4 flex items-center gap-2">
            <Database size={12} /> Dataset Architecture
          </h3>
          <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-5 shadow-lg">
            <p className="text-[#ccc] text-sm leading-relaxed mb-4">
              {excelSummary}
            </p>
            <div className="grid grid-cols-2 gap-4 border-t border-[#222] pt-4">
              <div>
                <p className="text-[#555] text-[10px] font-mono uppercase">Total Rows</p>
                <p className="text-white font-medium">{raw.length.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[#555] text-[10px] font-mono uppercase">Integrity</p>
                <div className="flex items-center gap-1">
                  {quality?.score > 90 ? <CheckCircle2 size={12} className="text-[#06b6d4]" /> : <AlertCircle size={12} className="text-rose-500" />}
                  <p className="text-white font-medium">{quality?.score || 100}%</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h3 className="text-[#888] text-[10px] font-mono uppercase tracking-widest mb-4 flex items-center gap-2">
            <Info size={12} /> Key Interpretations
          </h3>
          <div className="space-y-3">
            {insights?.length > 0 ? (
              insights.map((insight, idx) => (
                <div key={idx} className="bg-[#0a0a0a] border border-[#222] rounded-lg p-4 relative overflow-hidden shadow-lg">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${insight.includes('CRITICAL') ? 'bg-rose-500' : 'bg-[#06b6d4]'}`} />
                  <p className={`text-sm leading-relaxed pl-2 ${insight.includes('CRITICAL') ? 'text-rose-200' : 'text-[#d1d5db]'}`}>
                    {insight}
                  </p>
                </div>
              ))
            ) : (
              <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-4 text-center">
                <p className="text-[#555] text-sm font-mono">No significant variance detected.</p>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="text-[#888] text-[10px] font-mono uppercase tracking-widest mb-4 flex items-center gap-2">
            <AlertCircle size={12} /> Outlier Detection
          </h3>
          {anomalies?.length > 0 ? (
            <div className="bg-[#0a0a0a] border border-rose-500/30 rounded-lg overflow-hidden shadow-lg">
              <div className="bg-rose-500/10 p-3 border-b border-rose-500/20 flex items-center justify-between">
                <span className="text-rose-500 text-xs font-mono uppercase truncate">Detected Spikes</span>
                <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shrink-0">{anomalies.length}</span>
              </div>
              <div className="p-0">
                {anomalies.slice(0, 5).map((anomaly, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 border-b border-[#222] last:border-0 hover:bg-[#111] transition-colors">
                    <span className="text-[#888] text-xs font-mono truncate mr-2">Row: {anomaly.index}</span>
                    <span className="text-white text-sm font-medium shrink-0">{anomaly.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-5 flex items-center gap-3 shadow-lg">
              {/* FIXED: shrink-0 moved inside className */}
              <CheckCircle2 className="text-[#06b6d4] shrink-0" size={20} />
              <div className="min-w-0">
                <p className="text-white text-sm truncate">Data is stable.</p>
                <p className="text-[#666] text-xs truncate">No statistical anomalies detected.</p>
              </div>
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h3 className="text-[#888] text-[10px] font-mono uppercase tracking-widest mb-4 flex items-center gap-2">
            <FileSpreadsheet size={12} /> Excel Mapping
          </h3>
          <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-2 space-y-1 overflow-hidden">
            {schema.numeric.map(col => (
              <div key={col} className="flex justify-between items-center p-2 rounded hover:bg-[#111] min-w-0">
                <span className="text-[#ccc] text-sm truncate pr-4">{col}</span>
                <span className="text-[#06b6d4] text-[10px] font-mono border border-[#06b6d4]/30 bg-[#06b6d4]/10 px-2 py-0.5 rounded shrink-0">NUMERIC</span>
              </div>
            ))}
            {schema.categorical.map(col => (
              <div key={col} className="flex justify-between items-center p-2 rounded hover:bg-[#111] min-w-0">
                <span className="text-[#ccc] text-sm truncate pr-4">{col}</span>
                <span className="text-[#8b5cf6] text-[10px] font-mono border border-[#8b5cf6]/30 bg-[#8b5cf6]/10 px-2 py-0.5 rounded shrink-0">STRING</span>
              </div>
            ))}
            {schema.temporal.map(col => (
              <div key={col} className="flex justify-between items-center p-2 rounded hover:bg-[#111] min-w-0">
                <span className="text-[#ccc] text-sm truncate pr-4">{col}</span>
                <span className="text-[#10b981] text-[10px] font-mono border border-[#10b981]/30 bg-[#10b981]/10 px-2 py-0.5 rounded shrink-0">DATE</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}