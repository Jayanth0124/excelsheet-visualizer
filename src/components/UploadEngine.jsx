import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileSpreadsheet, Cpu, CheckCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { analyzeDataset } from '../utils/DataEngine';

export default function UploadEngine({ onDataReady }) {
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, reading, analyzing, complete
  const [progressText, setProgressText] = useState('');

  const processFile = async (file) => {
    setStatus('reading');
    setProgressText('Extracting binary streams...');
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      setStatus('analyzing');
      setProgressText('AI Engine detecting schema & normalizing data...');
      
      // Simulate heavy processing for UX
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      
      setProgressText('Generating dynamic KPIs and visual maps...');
      await new Promise(resolve => setTimeout(resolve, 1200));

      const analyticsPayload = analyzeDataset(jsonData);
      
      setStatus('complete');
      setTimeout(() => onDataReady(analyticsPayload), 800);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full max-w-4xl mx-auto p-6">
      <AnimatePresence mode="wait">
        {status === 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`w-full relative overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300 backdrop-blur-xl ${
              isDragging ? 'border-primary bg-primary/10' : 'border-white/10 bg-surface/50 hover:bg-surface'
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <div className="p-20 text-center flex flex-col items-center cursor-pointer">
              <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-primary to-primaryGlow p-[1px] mb-6">
                <div className="h-full w-full bg-surface rounded-full flex items-center justify-center">
                  <UploadCloud className="w-8 h-8 text-primary" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-white mb-3">Initialize Workspace</h2>
              <p className="text-gray-400 max-w-md">
                Drag & drop your Excel or CSV files. Our engine will automatically normalize, map schemas, and generate insights.
              </p>
              <input 
                type="file" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                accept=".xlsx, .xls, .csv"
                onChange={(e) => e.target.files[0] && processFile(e.target.files[0])}
              />
            </div>
          </motion.div>
        )}

        {(status === 'reading' || status === 'analyzing') && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg p-10 rounded-3xl bg-surface border border-white/5 relative overflow-hidden"
          >
            {/* Scanning Laser Effect */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/20 to-transparent animate-scan w-full h-32" />
            
            <div className="relative z-10 flex flex-col items-center">
              <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
              >
                <Cpu className="w-12 h-12 text-primaryGlow mb-6" />
              </motion.div>
              <h3 className="text-xl font-bold text-white mb-2">Processing Data Vector</h3>
              <p className="text-sm text-gray-400 font-mono">{progressText}</p>
              
              <div className="w-full h-1 bg-white/10 rounded-full mt-8 overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-primary to-primaryGlow"
                  initial={{ width: '0%' }}
                  animate={{ width: status === 'analyzing' ? '80%' : '30%' }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}