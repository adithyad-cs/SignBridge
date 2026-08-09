import React from 'react';
import { useCommunication } from '../../context/CommunicationContext';
import { Sparkles, ShieldAlert, Video, Brain, Volume2, ArrowRight } from 'lucide-react';

export const LandingHero: React.FC = () => {
  const { setActiveMode } = useCommunication();

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800/80 p-6 sm:p-10 mb-8 shadow-2xl">
      
      {/* Background Ambient Glows */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center gap-6">
        
        {/* Pitch Tagline Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold shadow-inner">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />
          <span>An assistive gesture-to-voice communication system for essential everyday phrases</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
          What if you could speak <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
            without saying a word?
          </span>
        </h1>

        {/* Problem Statement */}
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl font-medium leading-relaxed">
          Over 70 million deaf or non-verbal people worldwide face daily communication barriers when interacting with strangers, nurses, or police officers who do not know sign language. SignBridge translates hand gestures into spoken voice in real time — right inside your browser.
        </p>

        {/* Workflow Pipeline Diagram */}
        <div className="w-full max-w-3xl my-2 p-4 bg-slate-950/70 border border-slate-800/80 rounded-2xl backdrop-blur-md">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center text-center">
            
            <div className="flex flex-col items-center gap-1.5 p-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Video className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white">1. Webcam</span>
              <span className="text-[10px] text-slate-400">Browser Video</span>
            </div>

            <div className="hidden sm:flex justify-center text-slate-600 font-bold">➔</div>

            <div className="flex flex-col items-center gap-1.5 p-2">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Brain className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white">2. Landmarks</span>
              <span className="text-[10px] text-slate-400">21 Hand Joints</span>
            </div>

            <div className="hidden sm:flex justify-center text-slate-600 font-bold">➔</div>

            <div className="flex flex-col items-center gap-1.5 p-2 col-span-2 sm:col-span-1">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Volume2 className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white">3. Text ➔ Speech</span>
              <span className="text-[10px] text-slate-400">Spoken Aloud</span>
            </div>

          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setActiveMode('main')}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/30 transition-all transform hover:-translate-y-0.5"
          >
            <span>Start Communicating Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveMode('emergency')}
            className="flex items-center gap-2 px-5 py-3 bg-red-950/80 hover:bg-red-900 border border-red-500/40 text-red-300 font-bold text-sm rounded-xl transition-all"
          >
            <ShieldAlert className="w-4 h-4 text-red-400" />
            <span>🚨 Emergency Mode</span>
          </button>

          <button
            onClick={() => setActiveMode('demo')}
            className="flex items-center gap-2 px-5 py-3 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm rounded-xl transition-all"
          >
            <span>🎮 Demo Mode</span>
          </button>
        </div>

      </div>
    </div>
  );
};
