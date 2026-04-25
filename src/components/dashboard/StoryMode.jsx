import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function StoryMode({ intelligence, onClose }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Failsafe: Ensure we always have an array to map over
  const slides = intelligence?.insights?.length > 0 
    ? intelligence.insights 
    : ["No significant anomalies or insights detected in the current data vector."];

  const next = () => setCurrentSlide(prev => Math.min(prev + 1, slides.length - 1));
  const prev = () => setCurrentSlide(prev => Math.max(prev - 1, 0));

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center animate-in fade-in duration-500">
      
      {/* Header Controls */}
      <div className="absolute top-0 w-full p-8 flex justify-between items-center border-b border-[#222]">
        <span className="text-[#666] font-mono text-xs uppercase tracking-widest">Executive Briefing Mode</span>
        <button onClick={onClose} className="text-white hover:text-red-500 transition-colors bg-[#111] p-2 rounded-full border border-[#333]">
          <X size={20} />
        </button>
      </div>

      {/* Slide Content */}
      <div className="w-full max-w-6xl px-8 text-center relative">
        <h2 className={`text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter leading-tight transition-all duration-300 ${slides[currentSlide].includes('CRITICAL') ? 'text-red-500' : 'text-white'}`}>
          {slides[currentSlide]}
        </h2>
        
        {/* Progress Indicators */}
        <div className="flex justify-center gap-3 mt-20">
          {slides.map((_, i) => (
            <div key={i} className={`h-1 rounded transition-all duration-300 ${i === currentSlide ? 'bg-white w-12' : 'bg-[#333] w-4'}`} />
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="absolute bottom-12 w-full px-12 flex justify-between">
        <button 
          onClick={prev} 
          disabled={currentSlide === 0} 
          className="p-4 rounded-full border border-[#333] text-white disabled:opacity-20 hover:bg-[#111] transition-all"
        >
          <ChevronLeft size={24} />
        </button>
        <button 
          onClick={next} 
          disabled={currentSlide === slides.length - 1} 
          className="p-4 rounded-full border border-[#333] text-white disabled:opacity-20 hover:bg-[#111] transition-all"
        >
          <ChevronRight size={24} />
        </button>
      </div>
      
    </div>
  );
}