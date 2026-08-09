import React, { useRef, useCallback, useState } from 'react';
import { CommunicationProvider, useCommunication } from './context/CommunicationContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { LandingHero } from './components/layout/LandingHero';
import { WebcamStream } from './components/webcam/WebcamStream';
import { GestureOverlay } from './components/gesture/GestureOverlay';
import { HistoryTimeline } from './components/conversation/HistoryTimeline';
import { VoiceInput } from './components/conversation/VoiceInput';
import { EmergencyMode } from './components/modes/EmergencyMode';
import { DemoMode } from './components/modes/DemoMode';
import { TeachSignBridge } from './components/modes/TeachSignBridge';
import { VocabularyGuide } from './components/gesture/VocabularyGuide';

import { GestureRecognizer } from './engine/GestureRecognizer';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { Point3D } from './types';

const MainAppContent: React.FC = () => {
  const { isMuted, toggleMute, speak } = useSpeechSynthesis();
  const { activeMode, setCurrentResult, addMessage } = useCommunication();

  const recognizerRef = useRef(new GestureRecognizer());
  const [currentRawLandmarks, setCurrentRawLandmarks] = useState<Point3D[]>([]);

  // Frame landmarks callback from WebcamStream
  const handleLandmarks = useCallback(
    (landmarks: Point3D[]) => {
      setCurrentRawLandmarks(landmarks);
      const result = recognizerRef.current.processLandmarks(landmarks);
      setCurrentResult(result);

      // If gesture candidate holds and confirms, speak out loud & append to conversation feed!
      if (result.isConfirmed && result.definition) {
        speak(result.definition.phrase);
        addMessage(
          result.definition.phrase,
          'user',
          result.gestureId,
          result.confidence,
          result.gestureId === 'HELP' || result.gestureId === 'EMERGENCY' || result.gestureId === 'PAIN'
        );
      }
    },
    [addMessage, setCurrentResult, speak]
  );

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      <Header isMuted={isMuted} onToggleMute={toggleMute} />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        
        {/* Mode Controller Switcher */}
        {activeMode === 'main' && (
          <>
            <LandingHero />

            {/* Core Two-Way Communication Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Live Camera + Recognition Overlay */}
              <div className="lg:col-span-7 flex flex-col gap-5">
                <WebcamStream
                  onLandmarks={handleLandmarks}
                  isMuted={isMuted}
                  active={activeMode === 'main'}
                />
                <GestureOverlay />
              </div>

              {/* Right Column: History Timeline Feed + Voice Input */}
              <div className="lg:col-span-5 flex flex-col gap-5">
                <HistoryTimeline onSpeakText={speak} />
                <VoiceInput />
              </div>

            </div>
          </>
        )}

        {activeMode === 'emergency' && <EmergencyMode onSpeak={speak} />}
        {activeMode === 'demo' && <DemoMode onSpeak={speak} />}
        {activeMode === 'teach' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 flex flex-col gap-5">
              <WebcamStream
                onLandmarks={handleLandmarks}
                isMuted={isMuted}
                active={activeMode === 'teach'}
              />
            </div>
            <div className="lg:col-span-7">
              <TeachSignBridge currentRawLandmarks={currentRawLandmarks} />
            </div>
          </div>
        )}
        {activeMode === 'vocab' && <VocabularyGuide />}

      </main>

      <Footer />
    </div>
  );
};

export function App() {
  return (
    <CommunicationProvider>
      <MainAppContent />
    </CommunicationProvider>
  );
}

export default App;
