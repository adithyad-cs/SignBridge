import { Point3D, GestureId, RecognitionResult } from '../types';
import { LandmarkNormalizer } from './LandmarkNormalizer';
import { GeometricClassifier } from './GeometricClassifier';
import { MotionAnalyzer } from './MotionAnalyzer';
import { GESTURE_VOCABULARY } from '../constants/vocabulary';

export class GestureRecognizer {
  private motionAnalyzer = new MotionAnalyzer();

  // Hold-to-confirm state
  private candidateGesture: GestureId = 'UNKNOWN';
  private holdFrameCount: number = 0;
  private readonly requiredHoldFrames: number = 12; // ~0.4 - 0.5s at 30fps

  // Cooldown state
  private lastConfirmedGesture: GestureId = 'UNKNOWN';
  private cooldownUntilTimestamp: number = 0;
  private readonly cooldownMs: number = 2200; // 2.2 seconds between identical triggers

  public processLandmarks(rawLandmarks: Point3D[]): RecognitionResult {
    if (!rawLandmarks || rawLandmarks.length < 21) {
      this.resetHold();
      this.motionAnalyzer.clear();
      return {
        gestureId: 'UNKNOWN',
        confidence: 0,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'No hands in camera view',
      };
    }

    // 1. Normalize
    const { landmarks: normLandmarks, wrist } = LandmarkNormalizer.normalize(rawLandmarks);
    this.motionAnalyzer.addFrame(wrist);
    const motionScore = this.motionAnalyzer.getMotionScore();

    // 2. Classify raw frame
    const frameResult = GeometricClassifier.classifyFrame(normLandmarks, motionScore);

    const now = Date.now();
    const isCooldownActive =
      frameResult.gestureId === this.lastConfirmedGesture &&
      now < this.cooldownUntilTimestamp;

    if (frameResult.gestureId === 'UNKNOWN' || frameResult.confidence < 75) {
      this.resetHold();
      // If hand was released to UNKNOWN, clear cooldown early so user can repeat gesture
      if (frameResult.gestureId === 'UNKNOWN') {
        this.lastConfirmedGesture = 'UNKNOWN';
      }
      return {
        ...frameResult,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: isCooldownActive ? 'Cooldown active' : frameResult.reasoning,
      };
    }

    // 3. Hold-to-Confirm logic
    if (frameResult.gestureId === this.candidateGesture) {
      this.holdFrameCount++;
    } else {
      this.candidateGesture = frameResult.gestureId;
      this.holdFrameCount = 1;
    }

    const progress = Math.min(1.0, this.holdFrameCount / this.requiredHoldFrames);
    const isConfirmed = this.holdFrameCount >= this.requiredHoldFrames && !isCooldownActive;

    if (isConfirmed) {
      this.lastConfirmedGesture = frameResult.gestureId;
      this.cooldownUntilTimestamp = now + this.cooldownMs;
      this.resetHold();
    }

    return {
      gestureId: frameResult.gestureId,
      confidence: frameResult.confidence,
      definition: GESTURE_VOCABULARY[frameResult.gestureId],
      isConfirmed,
      holdProgress: isConfirmed ? 1.0 : progress,
      reasoning: isCooldownActive
        ? `Coooling down... release hand to repeat ${frameResult.gestureId}`
        : isConfirmed
        ? `Confirmed! Spoken aloud: "${GESTURE_VOCABULARY[frameResult.gestureId]?.phrase}"`
        : `Holding gesture (${Math.round(progress * 100)}%)`,
    };
  }

  private resetHold(): void {
    this.candidateGesture = 'UNKNOWN';
    this.holdFrameCount = 0;
  }

  public resetAll(): void {
    this.resetHold();
    this.lastConfirmedGesture = 'UNKNOWN';
    this.cooldownUntilTimestamp = 0;
    this.motionAnalyzer.clear();
  }
}
