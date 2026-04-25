import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import UploadZone from './components/upload/UploadZone';
import DashboardManager from './components/dashboard/DashboardManager';
import { NexusEngine } from './utils/NexusEngine'; // Assuming this is your engine path

export default function App() {
  const [systemData, setSystemData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFilesReceived = async (files) => {
    setIsProcessing(true);
    try {
      const fileArray = Array.from(files);
      const processedState = await NexusEngine.processMultipleFiles(fileArray);
      setSystemData(processedState);
    } catch (error) {
      console.error("Engine processing failed:", error);
      alert("Failed to process telemetry data. Ensure files are valid CSV/XLSX.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    // FIXED: Removed any padding/margins from the root layout wrappers
    <div className="min-h-screen bg-black relative selection:bg-[#06b6d4]/30 text-white font-sans m-0 p-0 overflow-hidden">
      
      {/* FIXED: Removed the pt-16 (padding-top) that was pushing the dashboard down */}
      <main className="relative z-10 w-full min-h-screen flex flex-col m-0 p-0">
        <AnimatePresence mode="wait">
          {!systemData ? (
            <motion.div 
              key="upload"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="flex-1 flex items-center justify-center w-full h-full"
            >
              <UploadZone onFilesSelected={handleFilesReceived} isProcessing={isProcessing} />
            </motion.div>
          ) : (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="w-full flex-1 flex flex-col h-full"
            >
              <DashboardManager systemData={systemData} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
    </div>
  );
}