import React from 'react';
import { useCommunication } from '../../context/CommunicationContext';
import { Camera, Activity, Cpu, Volume2, Gauge } from 'lucide-react';

interface TechStatusProps {
  fps: number;
  cameraState: 'active' | 'starting' | 'error' | 'off';
  handTrackingState: 'detecting' | 'searching' | 'idle';
  isMuted: boolean;
}

export const TechStatus: React.FC<TechStatusProps> = ({
  fps,
  cameraState,
  handTrackingState,
  isMuted,
}) => {
  const { currentResult } = useCommunication();

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs font-bold text-slate-300 uppercase tracking-wider">
        <span className="flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-indigo-400" />
          Technical Status Panel
        </span>
        <span className="text-[10px] text-slate-400 font-mono">{fps} FPS</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        
        {/* Camera Status */}
        <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5" />
            Camera
          </span>
          <span
            className={`font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] ${
              cameraState === 'active'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : cameraState === 'starting'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                : 'bg-red-500/20 text-red-400 border border-red-500/30'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${cameraState === 'active' ? 'bg-emerald-400' : 'bg-red-400'}`} />
            {cameraState === 'active' ? 'Active' : cameraState === 'starting' ? 'Starting' : 'Off'}
          </span>
        </div>

        {/* Hand Tracking Status */}
        <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5" />
            Tracking
          </span>
          <span
            className={`font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] ${
              handTrackingState === 'detecting'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                handTrackingState === 'detecting' ? 'bg-indigo-400 animate-ping' : 'bg-slate-500'
              }`}
            />
            {handTrackingState === 'detecting' ? 'Detecting' : 'Searching'}
          </span>
        </div>

        {/* Speech Engine */}
        <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5" />
            Speech
          </span>
          <span
            className={`font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] ${
              !isMuted
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-red-500/20 text-red-400 border border-red-500/30'
            }`}
          >
            {!isMuted ? 'Ready' : 'Muted'}
          </span>
        </div>

        {/* Current Recognition */}
        <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5" />
            Engine
          </span>
          <span className="font-mono text-indigo-400 font-bold text-[11px] truncate max-w-[80px]">
            {currentResult.gestureId !== 'UNKNOWN'
              ? `${currentResult.gestureId} (${currentResult.confidence}%)`
              : 'Idle'}
          </span>
        </div>

      </div>
    </div>
  );
};
