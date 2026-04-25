import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileSpreadsheet, X } from "lucide-react";

export default function UploadZone({ onFilesSelected, isProcessing }) {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState([]);

  const handleFiles = (fileList) => {
    const arr = Array.from(fileList);
    setFiles(arr);
    onFilesSelected(arr);
  };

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
    if (e.dataTransfer.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#060607] text-white overflow-hidden">

      {/* 🌌 BACKGROUND LAYERS */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(56,189,248,0.15),transparent_40%),radial-gradient(circle_at_80%_70%,rgba(139,92,246,0.15),transparent_40%)]" />

      <div className="absolute inset-0 opacity-[0.05]">
        <div className="w-full h-full bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      {/* 🧠 MAIN WRAPPER */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 py-16">

        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-14"
        >
          <div className="w-16 h-16 mx-auto mb-6 rounded-xl bg-[#0f0f11] border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.8)]">
            <img src="/logo.png" className="w-full h-full object-cover" />
          </div>

          <h1 className="text-6xl font-semibold tracking-tight">
            MetricForge
          </h1>

          <p className="text-gray-400 mt-3 text-sm tracking-wide">
            Advanced Data Processing Interface
          </p>
        </motion.div>

        {/* 🔥 MAIN GLASS PANEL */}
        <div className="relative w-full max-w-5xl">

          {/* OUTER SHADOW FRAME */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-white/5 to-transparent blur-xl" />

          {/* INNER PANEL */}
          <label
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative block rounded-3xl border backdrop-blur-xl transition-all duration-500 cursor-pointer
              ${isDragging ? "border-blue-400 bg-blue-500/5 scale-[1.02]" : "border-white/10 bg-[#0b0b0d]/80"}
            `}
          >
            <input
              type="file"
              multiple
              className="hidden"
              accept=".csv,.xlsx"
              onChange={(e) => handleFiles(e.target.files)}
            />

            {/* GRID OVERLAY */}
            <div className="absolute inset-0 opacity-[0.04] pointer-events-none rounded-3xl">
              <div className="w-full h-full bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:40px_40px]" />
            </div>

            {/* CONTENT */}
            <div className="p-12 flex flex-col items-center justify-center">

              {!isProcessing ? (
                <>
                  {/* ICON */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#111] to-[#0a0a0a] border border-white/10 flex items-center justify-center shadow-inner mb-8"
                  >
                    <UploadCloud size={36} className="text-blue-400" />
                  </motion.div>

                  <h2 className="text-2xl font-medium mb-2">
                    Upload Data Files
                  </h2>

                  <p className="text-gray-500 text-sm mb-6">
                    Drag & drop or click to browse
                  </p>

                  {/* FILE LIST */}
                  <AnimatePresence>
                    {files.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="w-full mt-6 space-y-3"
                      >
                        {files.map((file, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#0f0f11] border border-white/10"
                          >
                            <div className="flex items-center gap-3">
                              <FileSpreadsheet size={18} className="text-green-400" />
                              <span className="text-sm">{file.name}</span>
                            </div>
                            <X size={16} className="text-gray-500" />
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <div className="flex flex-col items-center space-y-6">
                  <div className="w-14 h-14 border-2 border-white/10 border-t-blue-400 rounded-full animate-spin" />

                  <p className="text-blue-400 text-sm tracking-wide">
                    Analyzing Dataset...
                  </p>

                  <div className="text-xs text-gray-500 space-y-1 text-center">
                    <p>Parsing columns</p>
                    <p>Detecting relationships</p>
                    <p>Generating insights</p>
                  </div>
                </div>
              )}
            </div>
          </label>
        </div>

        {/* FOOTER */}
        <div className="mt-10 text-xs text-gray-600 tracking-wide">
          MetricForge • Data Intelligence Engine
        </div>
      </div>
    </div>
  );
}