import React from 'react';
import { useCommunication } from '../../context/CommunicationContext';
import { Volume2, Trash2, User, Mic, Clock, ShieldAlert } from 'lucide-react';

interface HistoryTimelineProps {
  onSpeakText: (text: string) => void;
}

export const HistoryTimeline: React.FC<HistoryTimelineProps> = ({ onSpeakText }) => {
  const { messages, clearMessages, deleteMessage } = useCommunication();

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col h-full min-h-[420px]">
      
      {/* Feed Header */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Conversation Feed
          </h3>
          <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-500/20 text-indigo-300 rounded-full font-mono">
            {messages.length} messages
          </span>
        </div>

        {messages.length > 0 && (
          <button
            onClick={clearMessages}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-400 transition-colors"
            title="Clear all messages"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Message Timeline Stream */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 max-h-[480px]">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center p-6 border-2 border-dashed border-slate-800 rounded-xl">
            <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center text-slate-500 mb-2">
              💬
            </div>
            <p className="text-sm font-semibold text-slate-300">No conversation history yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Perform a hand gesture in front of the camera or use voice input to start communicating.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.speaker === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 group transition-all ${
                  isUser ? 'justify-start' : 'justify-end'
                }`}
              >
                {/* User Avatar (Left) */}
                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold shrink-0 text-sm">
                    {msg.emoji || '✋'}
                  </div>
                )}

                {/* Bubble Container */}
                <div className={`max-w-[82%] sm:max-w-[75%]`}>
                  {/* Speaker Label & Timestamp */}
                  <div className={`flex items-center gap-2 mb-1 text-[11px] font-medium text-slate-400 ${
                    isUser ? 'justify-start' : 'justify-end'
                  }`}>
                    <span>{isUser ? 'SignBridge User' : 'Other Person'}</span>
                    <span>•</span>
                    <span>{formatTime(msg.timestamp)}</span>
                    {msg.isEmergency && (
                      <span className="flex items-center gap-1 text-[10px] text-red-400 font-bold px-1.5 py-0.2 bg-red-500/20 rounded">
                        <ShieldAlert className="w-3 h-3" />
                        Urgent
                      </span>
                    )}
                  </div>

                  {/* Speech Bubble */}
                  <div
                    className={`p-3.5 rounded-2xl text-sm leading-relaxed border relative shadow-md ${
                      isUser
                        ? msg.isEmergency
                          ? 'bg-red-950/80 border-red-500/50 text-white rounded-tl-none'
                          : 'bg-indigo-950/70 border-indigo-500/40 text-slate-100 rounded-tl-none'
                        : 'bg-slate-800/90 border-slate-700 text-slate-100 rounded-tr-none'
                    }`}
                  >
                    <p className="font-medium">{msg.text}</p>

                    {/* Footer Actions: Replay Audio & Delete */}
                    <div className="mt-2.5 pt-2 border-t border-slate-700/50 flex items-center justify-between gap-3 text-[11px]">
                      <button
                        onClick={() => onSpeakText(msg.text)}
                        className="flex items-center gap-1.5 font-semibold text-indigo-300 hover:text-white transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Replay Audio</span>
                      </button>

                      <button
                        onClick={() => deleteMessage(msg.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-400 transition-opacity"
                        title="Delete message"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Other Person Avatar (Right) */}
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold shrink-0">
                    <Mic className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
