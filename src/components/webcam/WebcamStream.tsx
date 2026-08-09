import React from 'react';
import { useMediaPipe } from '../../hooks/useMediaPipe';
import { Point3D } from '../../types';
import { TechStatus } from './TechStatus';
import { Camera, CameraOff, RefreshCw } from 'lucide-react';

interface WebcamStreamProps {
  onLandmarks: (landmarks: Point3D[]) => void;
  isMuted: boolean;
  active: boolean;
}

export const WebcamStream: React.FC<WebcamStreamProps> = ({ onLandmarks, isMuted, active }) => {
  const { videoRef, canvasRef, cameraState, errorMessage, handTrackingState, fps } = useMediaPipe({
    onLandmarks,
    active,
  });

  return (
    <div className="flex flex-col gap-3">
      {/* Video & Skeleton Canvas Container */}
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl group">
        
        {/* HTML5 Video */}
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover transform -scale-x-100 transition-opacity duration-500 ${
            cameraState === 'active' ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Skeleton Landmarks Canvas */}
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="absolute inset-0 w-full h-full object-cover transform -scale-x-100 pointer-events-none z-10"
        />

        {/* HUD Indicator Badge */}
        {cameraState === 'active' && (
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-xs text-white shadow-lg">
            <span
              className={`w-2 h-2 rounded-full ${
                handTrackingState === 'detecting'
                  ? 'bg-emerald-400 animate-ping'
                  : 'bg-amber-400'
              }`}
            />
            <span className="font-semibold">
              {handTrackingState === 'detecting' ? '21 Landmarks Tracking' : 'Position Hand in View'}
            </span>
          </div>
        )}

        {/* Starting / Loading Overlay */}
        {cameraState === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 gap-3 z-30">
            <RefreshCw className="w-10 h-10 text-indigo-400 animate-spin" />
            <p className="text-sm text-slate-300 font-medium">Starting webcam & MediaPipe Hand Tracker...</p>
          </div>
        )}

        {/* Error / Off Overlay */}
        {(cameraState === 'error' || cameraState === 'off') && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 p-6 text-center gap-3 z-30">
            <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-1">
              <CameraOff className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {cameraState === 'error' ? 'Camera Access Denied or Unavailable' : 'Camera Feed Paused'}
            </h3>
            <p className="text-xs text-slate-400 max-w-md">
              {errorMessage || 'SignBridge uses your webcam locally to recognize hand gestures. Ensure camera permissions are enabled.'}
            </p>
            {cameraState === 'error' && (
              <button
                onClick={() => window.location.reload()}
                className="mt-2 flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                Retry Camera
              </button>
            )}
          </div>
        )}

      </div>

      {/* Technical Status Panel */}
      <TechStatus
        fps={fps}
        cameraState={cameraState}
        handTrackingState={handTrackingState}
        isMuted={isMuted}
      />
    </div>
  );
};
