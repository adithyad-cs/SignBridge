import React from 'react';
import { ALL_GESTURE_LIST } from '../../constants/vocabulary';
import { BookOpen, Hand } from 'lucide-react';

export const VocabularyGuide: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 p-6 bg-slate-900/90 border border-slate-800 rounded-3xl shadow-2xl">
      
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-white">📖 Supported Gesture Vocabulary</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            SignBridge detects 10 essential everyday phrases with high geometric accuracy.
          </p>
        </div>
      </div>

      {/* Instruction Banner */}
      <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-indigo-300 flex items-center gap-2">
            Learn a Gesture → Try It Live
          </h3>
          <p className="text-xs text-slate-300 mt-0.5 font-medium">
            Explore the supported gestures below, then go to Dashboard to test them using your camera.
          </p>
        </div>
      </div>

      {/* Vocabulary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ALL_GESTURE_LIST.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 transition-all"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-3xl" style={{ fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", sans-serif' }}>
                  {item.emoji}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                    item.category === 'emergency'
                      ? 'bg-red-500/20 text-red-400 border-red-500/30'
                      : item.category === 'social'
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {item.category}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white">{item.label}</h3>
              <p className="text-xs font-semibold text-indigo-300 italic mt-0.5">
                "{item.phrase}"
              </p>
              <p className="text-xs text-slate-400 mt-2 font-normal">
                {item.description}
              </p>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-900 flex items-center gap-1 text-[10px] text-slate-500 font-mono">
              <Hand className="w-3 h-3 text-slate-400" />
              <span>Geometric Pattern: {item.id}</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
