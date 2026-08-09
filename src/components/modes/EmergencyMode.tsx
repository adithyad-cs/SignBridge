import React from 'react';
import { useCommunication } from '../../context/CommunicationContext';
import { EMERGENCY_PRIORITY_GESTURES } from '../../constants/vocabulary';
import { ShieldAlert, Volume2, ArrowLeft, Info } from 'lucide-react';
import { GestureId } from '../../types';

interface EmergencyModeProps {
  onSpeak: (text: string) => void;
}

export const EmergencyMode: React.FC<EmergencyModeProps> = ({ onSpeak }) => {
  const { addMessage, setActiveMode } = useCommunication();

  const handleEmergencyTrigger = (gestureId: GestureId, phrase: string, emoji: string) => {
    onSpeak(phrase);
    addMessage(phrase, 'user', gestureId, 99, true);
  };

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 bg-slate-950 min-h-screen text-white border-2 border-red-600/60 rounded-3xl shadow-2xl shadow-red-950/50">
      
      {/* Emergency Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-red-600/40">
        <div className="flex items-center gap-3 text-red-500">
          <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center animate-pulse">
            <ShieldAlert className="w-7 h-7 text-red-500" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-red-500">
              🚨 EMERGENCY MODE
            </h1>
            <p className="text-xs text-red-300 font-semibold">
              High-visibility quick action communication interface
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveMode('main')}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Emergency Mode</span>
        </button>
      </div>

      {/* Safety Disclaimer Notice */}
      <div className="bg-red-950/60 border border-red-500/40 rounded-xl p-3.5 flex items-start gap-3 text-red-200 text-xs font-medium">
        <Info className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
        <div>
          <strong className="block text-white font-bold">Important Notice:</strong>
          SignBridge is an assistive communication aid. It does NOT automatically dial police, ambulance, or emergency services. For critical medical emergencies, call official emergency phone numbers immediately.
        </div>
      </div>

      {/* Giant Emergency Touch Cards Grid */}
      <div>
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
          Tap Card for Immediate Audio Speech Output
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {EMERGENCY_PRIORITY_GESTURES.map((item) => (
            <button
              key={item.id}
              onClick={() => handleEmergencyTrigger(item.id, item.phrase, item.emoji)}
              className="group relative flex items-center justify-between p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border-2 border-slate-800 hover:border-red-500 hover:shadow-xl hover:shadow-red-600/20 transition-all text-left transform active:scale-98"
            >
              <div className="flex items-center gap-4">
                <span className="text-4xl group-hover:scale-110 transition-transform">
                  {item.emoji}
                </span>
                <div>
                  <h3 className="text-xl font-black text-white group-hover:text-red-400 transition-colors">
                    {item.label}
                  </h3>
                  <p className="text-xs font-medium text-slate-300 mt-0.5">
                    "{item.phrase}"
                  </p>
                </div>
              </div>

              <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400 group-hover:bg-red-600 group-hover:text-white transition-all shrink-0">
                <Volume2 className="w-5 h-5" />
              </div>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
