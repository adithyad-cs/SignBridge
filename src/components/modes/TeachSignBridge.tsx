import React, { useState } from 'react';
import { CustomTemplateLearner } from '../../engine/CustomTemplateLearner';
import { LearnedTemplate, Point3D } from '../../types';
import { Brain, Plus, Trash2, CheckCircle2, Sparkles } from 'lucide-react';

interface TeachSignBridgeProps {
  currentRawLandmarks: Point3D[];
}

export const TeachSignBridge: React.FC<TeachSignBridgeProps> = ({ currentRawLandmarks }) => {
  const [learner] = useState(() => new CustomTemplateLearner());
  const [templates, setTemplates] = useState<LearnedTemplate[]>(() => learner.getTemplates());

  const [label, setLabel] = useState('');
  const [phrase, setPhrase] = useState('');
  const [emoji, setEmoji] = useState('🧠');
  const [message, setMessage] = useState<string | null>(null);

  const handleCaptureTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;

    if (!currentRawLandmarks || currentRawLandmarks.length < 21) {
      setMessage('⚠️ Please position your hand in front of the camera before saving.');
      return;
    }

    const created = learner.addTemplate(
      label.trim(),
      phrase.trim() || label.trim(),
      emoji || '🧠',
      currentRawLandmarks
    );

    if (created) {
      setTemplates([...learner.getTemplates()]);
      setLabel('');
      setPhrase('');
      setMessage(`✅ Saved custom gesture "${created.label}"! SignBridge can now recognize it.`);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleDelete = (id: string) => {
    learner.deleteTemplate(id);
    setTemplates([...learner.getTemplates()]);
  };

  return (
    <div className="flex flex-col gap-6 p-6 bg-slate-900/90 border border-slate-800 rounded-3xl shadow-2xl">
      
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <Brain className="w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-extrabold text-white">🧠 Teach SignBridge — Custom Sign Learning</h2>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-300 rounded-full">
              P2 Personalization
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Hold your custom hand shape in front of camera and record a custom phrase into local memory.
          </p>
        </div>
      </div>

      {/* Record New Custom Gesture Form */}
      <form onSubmit={handleCaptureTemplate} className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 flex flex-col gap-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          Record New Gesture Snapshot
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Gesture Label (e.g. DOCTOR)
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="DOCTOR"
              required
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Spoken Phrase
            </label>
            <input
              type="text"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              placeholder="I need to see a doctor."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Emoji Icon
            </label>
            <input
              type="text"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              placeholder="👨‍⚕️"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-center"
            />
          </div>
        </div>

        {message && (
          <p className="text-xs font-semibold text-amber-300 bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={!currentRawLandmarks || currentRawLandmarks.length < 21}
          className="self-start flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Capture Live Hand Landmarks & Save</span>
        </button>
      </form>

      {/* Saved Templates List */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
          Saved Custom Gestures ({templates.length})
        </h3>

        {templates.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No custom gestures recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{tpl.emoji}</span>
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                      {tpl.label}
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                    </h4>
                    <p className="text-xs text-slate-400">"{tpl.phrase}"</p>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(tpl.id)}
                  className="text-slate-500 hover:text-red-400 p-1.5 transition-colors"
                  title="Delete gesture"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
