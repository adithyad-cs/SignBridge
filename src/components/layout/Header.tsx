import React from 'react';
import { AppMode } from '../../types';
import { useCommunication } from '../../context/CommunicationContext';
import { ShieldAlert, PlaySquare, Brain, BookOpen, LayoutDashboard, Volume2, VolumeX, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  isMuted: boolean;
  onToggleMute: () => void;
}

export const Header: React.FC<HeaderProps> = ({ isMuted, onToggleMute }) => {
  const { activeMode, setActiveMode } = useCommunication();

  const navItems: { mode: AppMode; label: string; icon: React.ReactNode; badge?: string }[] = [
    { mode: 'main', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { mode: 'emergency', label: 'Emergency Mode', icon: <ShieldAlert className="w-4 h-4 text-red-400" />, badge: '🚨' },
    { mode: 'demo', label: 'Demo Mode', icon: <PlaySquare className="w-4 h-4 text-emerald-400" />, badge: '🎮' },
    { mode: 'teach', label: 'Teach SignBridge', icon: <Brain className="w-4 h-4 text-amber-400" />, badge: '🧠' },
    { mode: 'vocab', label: 'Vocabulary', icon: <BookOpen className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveMode('main')}>
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/25">
            <span className="text-xl font-black text-white">S</span>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-white font-sans">
                SIGN<span className="text-indigo-400">BRIDGE</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                MVP v1.0
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Communication without barriers.</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800/80 overflow-x-auto max-w-full">
          {navItems.map((item) => {
            const isActive = activeMode === item.mode;
            return (
              <button
                key={item.mode}
                onClick={() => setActiveMode(item.mode)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? item.mode === 'emergency'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                      : 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && <span className="text-[10px]">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        {/* Quick Controls & Privacy Badge */}
        <div className="flex items-center gap-3">
          <div className="hidden xl:flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>100% Local CV</span>
          </div>

          <button
            onClick={onToggleMute}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              isMuted
                ? 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20'
                : 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
            title={isMuted ? 'Unmute Audio Speech' : 'Mute Audio Speech'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            <span>{isMuted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>

      </div>
    </header>
  );
};
