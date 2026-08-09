import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  SpeakerMessage,
  RecognitionResult,
  AppMode,
  SystemDiagnostic,
  GestureId,
} from '../types';
import { GESTURE_VOCABULARY } from '../constants/vocabulary';

const STORAGE_KEY_MESSAGES = 'signbridge_history_messages_v1';

interface CommunicationContextType {
  messages: SpeakerMessage[];
  currentResult: RecognitionResult;
  setCurrentResult: (res: RecognitionResult) => void;
  activeMode: AppMode;
  setActiveMode: (mode: AppMode) => void;
  diagnostic: SystemDiagnostic;
  setDiagnostic: React.Dispatch<React.SetStateAction<SystemDiagnostic>>;
  addMessage: (text: string, speaker: 'user' | 'other', gestureId?: GestureId, confidence?: number, isEmergency?: boolean) => void;
  clearMessages: () => void;
  deleteMessage: (id: string) => void;
  replayMessage: (text: string) => void;
}

const defaultResult: RecognitionResult = {
  gestureId: 'UNKNOWN',
  confidence: 0,
  isConfirmed: false,
  holdProgress: 0,
  reasoning: 'Waiting for camera feed...',
};

const defaultDiagnostic: SystemDiagnostic = {
  cameraState: 'off',
  handTrackingState: 'idle',
  gestureEngineState: 'ready',
  speechState: 'available',
  voiceRecognitionState: 'idle',
  fps: 0,
  detectedHandsCount: 0,
};

const CommunicationContext = createContext<CommunicationContextType | undefined>(undefined);

export const CommunicationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<SpeakerMessage[]>([]);
  const [currentResult, setCurrentResult] = useState<RecognitionResult>(defaultResult);
  const [activeMode, setActiveMode] = useState<AppMode>('main');
  const [diagnostic, setDiagnostic] = useState<SystemDiagnostic>(defaultDiagnostic);

  // Load message history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MESSAGES);
      if (saved) {
        setMessages(JSON.parse(saved));
      } else {
        // Default initial welcome messages
        setMessages([
          {
            id: 'msg_welcome_1',
            timestamp: Date.now() - 60000,
            speaker: 'user',
            text: 'Hello! I am using SignBridge to communicate with you.',
            gestureId: 'HELLO',
            emoji: '👋',
            confidence: 96,
          },
          {
            id: 'msg_welcome_2',
            timestamp: Date.now() - 30000,
            speaker: 'other',
            text: 'Hello! That is great, I can hear you clearly.',
          },
        ]);
      }
    } catch (e) {
      console.error('Failed to load conversation history', e);
    }
  }, []);

  // Save message history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
    } catch (e) {
      console.error('Failed to persist messages', e);
    }
  }, [messages]);

  const addMessage = useCallback(
    (
      text: string,
      speaker: 'user' | 'other',
      gestureId?: GestureId,
      confidence?: number,
      isEmergency?: boolean
    ) => {
      const emoji = gestureId ? GESTURE_VOCABULARY[gestureId]?.emoji || '✋' : undefined;
      const newMsg: SpeakerMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        timestamp: Date.now(),
        speaker,
        text,
        gestureId,
        emoji,
        confidence,
        isEmergency,
      };

      setMessages((prev) => [newMsg, ...prev]);
    },
    []
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const deleteMessage = useCallback((id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  }, []);

  // Dummy placeholder for replay (actual speech trigger is tied to hook in components)
  const replayMessage = useCallback((_text: string) => {}, []);

  return (
    <CommunicationContext.Provider
      value={{
        messages,
        currentResult,
        setCurrentResult,
        activeMode,
        setActiveMode,
        diagnostic,
        setDiagnostic,
        addMessage,
        clearMessages,
        deleteMessage,
        replayMessage,
      }}
    >
      {children}
    </CommunicationContext.Provider>
  );
};

export function useCommunication() {
  const context = useContext(CommunicationContext);
  if (!context) {
    throw new Error('useCommunication must be used within a CommunicationProvider');
  }
  return context;
}
