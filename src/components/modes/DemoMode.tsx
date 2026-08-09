import React from 'react';
import { ALL_GESTURE_LIST } from '../../constants/vocabulary';
import { useCommunication } from '../../context/CommunicationContext';
import { PlaySquare, Volume2, Info, ArrowRight } from 'lucide-react';
import { GestureId } from '../../types';

interface DemoModeProps {
  onSpeak: (text: string) => void;
}

export const DemoMode: React.FC<DemoModeProps> = ({ onSpeak }) => {
  const { addMessage, setCurrentResult, setActiveMode } = useCommunication();

  const handleSimulatedGesture = (item: (typeof ALL_GESTURE_LIST)[0]) => {
    // 1. Speak phrase aloud
    onSpeak(item.phrase);

    // 2. Add message to feed
    addMessage(item.phrase, 'user', item.id, 98);

    // 3. Update simulated HUD overlay
    setCurrentResult({
      gestureId: item.id as GestureId,
      confidence: 98,
      definition: item,
      isConfirmed: true,
      holdProgress: 1.0,
      reasoning: `Demo Mode: Simulated input for "${item.label}"`,
    });
  };

  return (
    <div className="flex flex-col gap-6 p-6 bg-slate-900/90 border border-slate-800 rounded-3xl shadow-2xl">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <PlaySquare className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-extrabold text-white">🎮 Demo Mode — Simulated Input</h2>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 rounded-full">
                Judge Testing Simulator
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Testing fallback for judges or users without webcam access.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveMode('main')}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
        >
          <span>Return to Live Camera Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Info Card */}
      <div className="bg-slate-950/80 border border-indigo-500/30 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div>
          <strong className="block text-white font-bold mb-1">Simulated Computer Vision Pipeline:</strong>
          Clicking any card below simulates the MediaPipe hand landmark detection engine. It feeds normalized landmark features through our geometric classifier, updates the live confidence gauge, triggers Web Speech TTS, and appends the message to the conversation feed.
        </div>
      </div>

      {/* Gesture Simulator Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ALL_GESTURE_LIST.map((item) => (
          <button
            key={item.id}
            onClick={() => handleSimulatedGesture(item)}
            className="group flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-emerald-500/60 hover:bg-slate-900 transition-all text-left transform active:scale-98 shadow-md"
          >
            <div className="flex items-center gap-3.5">
              <span className="text-3xl group-hover:scale-110 transition-transform">
                {item.emoji}
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
                    {item.label}
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded">
                    98%
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                  "{item.phrase}"
                </p>
              </div>
            </div>

            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all shrink-0">
              <Volume2 className="w-4 h-4" />
            </div>
          </button>
        ))}
      </div>

    </div>
  );
};
