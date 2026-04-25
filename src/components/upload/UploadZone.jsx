import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud } from 'lucide-react';

export default function UploadZone({ onFilesSelected, isProcessing }) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  }, [onFilesSelected]);

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center p-6 min-h-[80vh]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
        className="text-center mb-12 flex flex-col items-center"
      >
        <div className="w-16 h-16 mb-6 rounded-md overflow-hidden bg-[#111] border border-[#333] shadow-lg">
           <img src="/logo.png" alt="MetricForge Logo" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white mb-4">
          MetricForge
        </h1>
        <p className="text-[#888] text-lg max-w-2xl mx-auto font-mono text-sm uppercase tracking-widest">
          Initialize Workspace via Telemetry Upload
        </p>
      </motion.div>

      {/* WRAP IN A LABEL: Clicking anywhere opens the file browser, and the native button is 100% hidden */}
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative w-full max-w-4xl h-96 bg-[#0a0a0a] border-2 border-dashed rounded-3xl flex flex-col items-center justify-center transition-all duration-500 shadow-2xl cursor-pointer ${
          isDragging ? 'border-[#06b6d4] bg-[#06b6d4]/5' : 'border-[#333] hover:border-[#555]'
        }`}
      >
        <input 
          type="file" 
          multiple
          className="hidden" 
          accept=".csv, .xlsx"
          onChange={(e) => e.target.files.length && onFilesSelected(e.target.files)}
          disabled={isProcessing}
        />
        
        {isProcessing ? (
          <div className="flex flex-col items-center space-y-6 z-0">
            <div className="w-16 h-16 border-4 border-[#222] border-t-[#06b6d4] rounded-full animate-spin" />
            <p className="text-[#06b6d4] font-mono text-sm tracking-widest uppercase animate-pulse">Compiling Vectors...</p>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center z-0 pointer-events-none">
            <div className="w-24 h-24 rounded-full bg-[#111] border border-[#222] flex items-center justify-center mb-8 shadow-inner">
              <UploadCloud size={40} className="text-[#06b6d4]" />
            </div>
            <h3 className="text-2xl font-medium text-white mb-3">Drag & Drop Datasets</h3>
            <p className="text-[#666] text-sm font-mono">Or click to browse .XLSX and .CSV structures</p>
          </motion.div>
        )}
      </label>
    </div>
  );
}