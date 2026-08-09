import React, { useState, useCallback } from 'react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useCommunication } from '../../context/CommunicationContext';
import { Mic, MicOff, Send, AlertTriangle, Sparkles } from 'lucide-react';

export const VoiceInput: React.FC = () => {
  const { addMessage } = useCommunication();
  const [manualText, setManualText] = useState('');

  const handleFinalSpeech = useCallback(
    (recognizedText: string) => {
      if (recognizedText.trim()) {
        addMessage(recognizedText.trim(), 'other');
      }
    },
    [addMessage]
  );

  const { isListening, transcript, isSupported, error, startListening, stopListening } =
    useSpeechRecognition(handleFinalSpeech);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualText.trim()) {
      addMessage(manualText.trim(), 'other');
      setManualText('');
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
      
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Mic className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Hearing Person Response
            </h3>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 rounded-full">
              Voice → Text
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Press microphone to speak out loud. Transcripts appear live in the conversation feed.
          </p>
        </div>
      </div>

      {/* Voice Recording Button & Live Transcript HUD */}
      {isSupported ? (
        <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
          
          <button
            onClick={isListening ? stopListening : startListening}
            className={`w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-all shadow-lg shrink-0 ${
              isListening
                ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse shadow-red-600/30'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-5 h-5" />
                <span>Stop Listening</span>
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                <span>🎙️ Speak to Respond</span>
              </>
            )}
          </button>

          {/* Live Transcript / Prompt */}
          <div className="w-full text-center sm:text-left">
            {isListening ? (
              <div className="flex items-center gap-2 text-emerald-400 font-medium text-xs">
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Listening... {transcript ? `"${transcript}"` : 'Speak clearly into microphone...'}</span>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                {transcript ? `Last recognized: "${transcript}"` : 'Click "Speak to Respond" to reply verbally.'}
              </p>
            )}
          </div>

        </div>
      ) : (
        /* Fallback for unsupported browsers */
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex items-center gap-3 text-amber-300 text-xs">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400" />
          <div>
            <strong className="block text-white">Speech Recognition Unavailable</strong>
            Web Speech Recognition is not supported by this browser. Use Chrome or Edge, or type manually below.
          </div>
        </div>
      )}

      {/* Error Message Display */}
      {error && (
        <p className="text-xs text-red-400 font-semibold">{error}</p>
      )}

      {/* Text Type Fallback Input */}
      <form onSubmit={handleManualSubmit} className="flex gap-2">
        <input
          type="text"
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          placeholder="Or type a response here..."
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
        />
        <button
          type="submit"
          disabled={!manualText.trim()}
          className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send</span>
        </button>
      </form>

    </div>
  );
};
