import React from 'react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#050505] border-t border-[#222] py-4 px-6 shrink-0 z-30 no-print mt-auto">
      <div className="max-w-[1800px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left">
        <p className="text-[#666] text-[10px] font-mono uppercase tracking-widest">
          &copy; {currentYear} METRICFORGE. All rights reserved.
        </p>
        <p className="text-[#666] text-[10px] font-mono uppercase tracking-widest flex items-center gap-2">
          Architected & Designed by 
          <a 
            href="https://jayanth.site" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-[#06b6d4] hover:text-white transition-colors border-b border-[#06b6d4] hover:border-white pb-0.5"
          >
            Jayanth
          </a>
        </p>
      </div>
    </footer>
  );
}