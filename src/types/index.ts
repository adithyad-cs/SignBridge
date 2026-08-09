export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export type Handedness = 'Left' | 'Right';

export type GestureId =
  | 'HELLO'
  | 'HELP'
  | 'THANK_YOU'
  | 'YES'
  | 'NO'
  | 'STOP'
  | 'WATER'
  | 'PAIN'
  | 'EMERGENCY'
  | 'BATHROOM'
  | 'UNKNOWN'
  | (string & {});

export interface GestureDefinition {
  id: GestureId;
  label: string;
  phrase: string;
  emoji: string;
  category: 'essential' | 'emergency' | 'social';
  description: string;
}

export interface RecognitionResult {
  gestureId: GestureId;
  confidence: number;
  definition?: GestureDefinition;
  isConfirmed: boolean;
  holdProgress: number; // 0 to 1
  reasoning?: string;
}

export interface SpeakerMessage {
  id: string;
  timestamp: number;
  speaker: 'user' | 'other';
  text: string;
  gestureId?: GestureId;
  emoji?: string;
  confidence?: number;
  isEmergency?: boolean;
}

export interface SystemDiagnostic {
  cameraState: 'active' | 'starting' | 'error' | 'off';
  cameraErrorMessage?: string;
  handTrackingState: 'detecting' | 'searching' | 'idle';
  gestureEngineState: 'ready' | 'analyzing' | 'confirmed' | 'cooldown';
  speechState: 'available' | 'speaking' | 'muted' | 'unsupported';
  voiceRecognitionState: 'idle' | 'listening' | 'processing' | 'unsupported';
  fps: number;
  detectedHandsCount: number;
}

export interface LearnedTemplate {
  id: string;
  label: string;
  phrase: string;
  emoji: string;
  normalizedLandmarks: Point3D[];
  createdAt: number;
}

export type AppMode = 'main' | 'emergency' | 'demo' | 'teach' | 'vocab';
