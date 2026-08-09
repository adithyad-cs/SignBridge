import React from 'react';
import { useCommunication } from '../../context/CommunicationContext';
import { Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

export const GestureOverlay: React.FC = () => {
  const { currentResult } = useCommunication();
  const { gestureId, confidence, definition, holdProgress, reasoning, isConfirmed } = currentResult;

  const isKnown = gestureId !== 'UNKNOWN' && definition;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-5 border transition-all duration-300 shadow-2xl ${
        isConfirmed
          ? 'bg-gradient-to-r from-emerald-950/90 via-slate-900 to-indigo-950/90 border-emerald-500/50 shadow-emerald-500/10'
          : isKnown
          ? 'bg-slate-900/90 border-indigo-500/40 shadow-indigo-500/10'
          : 'bg-slate-900/60 border-slate-800'
      }`}
    >
      {/* Background Accent Glow */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Left Side: Emoji + Gesture Name + Spoken Phrase */}
        <div className="flex items-center gap-4">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shadow-inner border transition-all transform ${
              isConfirmed
                ? 'bg-emerald-500/20 border-emerald-500/40 scale-110'
                : isKnown
                ? 'bg-indigo-500/20 border-indigo-500/30'
                : 'bg-slate-800 border-slate-700'
            }`}
          >
            {isKnown ? definition.emoji : '✋'}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Live Recognition
              </span>
              {isConfirmed && (
                <span className="flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 bg-emerald-500 text-slate-950 rounded-full uppercase tracking-wider animate-bounce">
                  <CheckCircle2 className="w-3 h-3" />
                  Spoken Aloud
                </span>
              )}
            </div>

            <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2 mt-0.5">
              {isKnown ? definition.label : 'Position Hand for Gesture'}
              {isKnown && (
                <span className="text-sm font-semibold text-indigo-400 font-mono">
                  {confidence}% confidence
                </span>
              )}
            </h2>

            <p className="text-sm text-slate-300 mt-1 font-medium italic">
              {isKnown ? `"${definition.phrase}"` : 'SignBridge will speak recognized phrases automatically.'}
            </p>
          </div>
        </div>

        {/* Right Side: Hold-to-Confirm Radial/Bar Progress */}
        {isKnown && (
          <div className="flex flex-col items-end gap-1.5 shrink-0 min-w-[140px]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{isConfirmed ? 'Confirmed!' : 'Hold to confirm'}</span>
            </div>

            {/* Progress Bar Container */}
            <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800 relative">
              <div
                className={`h-full transition-all duration-150 ease-out rounded-full ${
                  isConfirmed
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                    : 'bg-gradient-to-r from-indigo-500 via-indigo-400 to-purple-500'
                }`}
                style={{ width: `${Math.round(holdProgress * 100)}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              {Math.round(holdProgress * 100)}% complete
            </span>
          </div>
        )}

      </div>

      {/* Reasoning Footnote */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center gap-1.5 text-[11px] text-slate-400">
        <AlertCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
        <span>{reasoning}</span>
      </div>
    </div>
  );
};
