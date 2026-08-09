import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto bg-slate-950 border-t border-slate-800/80 py-6 px-4 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Privacy Declaration */}
        <div className="flex items-center gap-2 text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            <strong className="text-white">Privacy First:</strong> Your camera feed stays strictly inside your browser. No video or camera frames are uploaded or saved.
          </span>
        </div>

        {/* Disclaimer & Limitation Notice */}
        <div className="flex items-center gap-1.5 text-slate-400 max-w-xl text-center md:text-right">
          <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0 hidden sm:inline" />
          <p>
            An assistive gesture-to-voice prototype for essential phrases. Not a complete ASL/ISL translator. Emergency mode does not dispatch emergency services.
          </p>
        </div>

      </div>
    </footer>
  );
};
