import { Point3D, GestureId, RecognitionResult } from '../types';
import { GESTURE_VOCABULARY } from '../constants/vocabulary';
import { angle3D, dist3D } from './LandmarkNormalizer';

export interface GeometricFeatures {
  thumbExtended: boolean;
  indexExtended: boolean;
  middleExtended: boolean;
  ringExtended: boolean;
  pinkyExtended: boolean;

  thumbCurled: boolean;
  indexCurled: boolean;
  middleCurled: boolean;
  ringCurled: boolean;
  pinkyCurled: boolean;

  thumbIndexPinch: boolean;
  indexMiddleClose: boolean;
  middleRingClose: boolean;

  thumbDirectionY: 'up' | 'down' | 'neutral';
  palmNormalZ: number; // Negative = facing camera
  wristToMiddleRatio: number;
}

export class GeometricClassifier {
  public static extractFeatures(normLandmarks: Point3D[]): GeometricFeatures | null {
    if (!normLandmarks || normLandmarks.length < 21) return null;

    const p = normLandmarks;

    // Distances from Wrist (0) to MCPs
    const d0_2 = dist3D(p[0], p[2]); // Thumb MCP
    const d0_5 = dist3D(p[0], p[5]); // Index MCP
    const d0_9 = dist3D(p[0], p[9]); // Middle MCP
    const d0_13 = dist3D(p[0], p[13]); // Ring MCP
    const d0_17 = dist3D(p[0], p[17]); // Pinky MCP

    // Distances from Wrist (0) to Tips
    const d0_4 = dist3D(p[0], p[4]); // Thumb Tip
    const d0_8 = dist3D(p[0], p[8]); // Index Tip
    const d0_12 = dist3D(p[0], p[12]); // Middle Tip
    const d0_16 = dist3D(p[0], p[16]); // Ring Tip
    const d0_20 = dist3D(p[0], p[20]); // Pinky Tip

    // Extension Ratios
    const ratioThumb = d0_4 / (d0_2 || 1);
    const ratioIndex = d0_8 / (d0_5 || 1);
    const ratioMiddle = d0_12 / (d0_9 || 1);
    const ratioRing = d0_16 / (d0_13 || 1);
    const ratioPinky = d0_20 / (d0_17 || 1);

    // Extension booleans
    const indexExtended = ratioIndex > 1.5;
    const middleExtended = ratioMiddle > 1.5;
    const ringExtended = ratioRing > 1.5;
    const pinkyExtended = ratioPinky > 1.5;
    const thumbExtended = ratioThumb > 1.35 || p[4].x < p[2].x - 0.3 || p[4].x > p[2].x + 0.3;

    // Curled booleans
    const indexCurled = ratioIndex < 1.25;
    const middleCurled = ratioMiddle < 1.25;
    const ringCurled = ratioRing < 1.25;
    const pinkyCurled = ratioPinky < 1.25;
    const thumbCurled = ratioThumb < 1.15;

    // Inter-digit pinches / closeness
    const d4_8 = dist3D(p[4], p[8]);
    const d8_12 = dist3D(p[8], p[12]);
    const d12_16 = dist3D(p[12], p[16]);

    const thumbIndexPinch = d4_8 < 0.45;
    const indexMiddleClose = d8_12 < 0.35;
    const middleRingClose = d12_16 < 0.35;

    // Thumb Up vs Down vs Neutral
    let thumbDirectionY: 'up' | 'down' | 'neutral' = 'neutral';
    if (p[4].y < p[2].y - 0.25) thumbDirectionY = 'up';
    else if (p[4].y > p[2].y + 0.25) thumbDirectionY = 'down';

    // Palm Normal Vector (V1: Wrist->IndexMCP, V2: Wrist->PinkyMCP)
    const v1 = { x: p[5].x - p[0].x, y: p[5].y - p[0].y, z: p[5].z - p[0].z };
    const v2 = { x: p[17].x - p[0].x, y: p[17].y - p[0].y, z: p[17].z - p[0].z };
    const palmNormalZ = v1.x * v2.y - v1.y * v2.x;

    return {
      thumbExtended,
      indexExtended,
      middleExtended,
      ringExtended,
      pinkyExtended,
      thumbCurled,
      indexCurled,
      middleCurled,
      ringCurled,
      pinkyCurled,
      thumbIndexPinch,
      indexMiddleClose,
      middleRingClose,
      thumbDirectionY,
      palmNormalZ,
      wristToMiddleRatio: ratioMiddle,
    };
  }

  public static classifyFrame(
    normLandmarks: Point3D[],
    motionScore: number = 0
  ): RecognitionResult {
    const f = this.extractFeatures(normLandmarks);

    if (!f || !normLandmarks || normLandmarks.length < 21) {
      return {
        gestureId: 'UNKNOWN',
        confidence: 0,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'No clear hand landmarks detected',
      };
    }

    const p = normLandmarks;

    // 1. HELLO (OK-hand sign: Thumb and index finger form a circle, other three fingers extended)
    const isOkSign =
      f.thumbIndexPinch &&
      f.middleExtended &&
      f.ringExtended &&
      f.pinkyExtended;

    if (isOkSign) {
      return {
        gestureId: 'HELLO',
        confidence: 96,
        definition: GESTURE_VOCABULARY.HELLO,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'OK sign detected (Thumb & index forming circle, 3 fingers extended)',
      };
    }

    // 2. STOP (Open palm with all five fingers extended, facing camera, held relatively still)
    const isOpenPalm =
      f.indexExtended &&
      f.middleExtended &&
      f.ringExtended &&
      f.pinkyExtended &&
      f.thumbExtended &&
      !f.thumbIndexPinch;

    if (isOpenPalm && motionScore < 1.5) {
      return {
        gestureId: 'STOP',
        confidence: 96,
        definition: GESTURE_VOCABULARY.STOP,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'Open forward flat palm detected',
      };
    }

    // 3. EMERGENCY (✌️ Index + Middle fingers extended UP, Ring and Pinky curled)
    const isEmergencyV =
      f.indexExtended &&
      f.middleExtended &&
      (f.ringCurled || !f.ringExtended) &&
      (f.pinkyCurled || !f.pinkyExtended) &&
      !f.thumbIndexPinch;

    if (isEmergencyV) {
      return {
        gestureId: 'EMERGENCY',
        confidence: 96,
        definition: GESTURE_VOCABULARY.EMERGENCY,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'Two-finger V sign emergency gesture detected (Index & Middle extended)',
      };
    }

    // 4. HELP / SOS (🤟 Index + Pinky extended, Middle & Ring curled)
    if (
      f.indexExtended &&
      f.pinkyExtended &&
      (f.middleCurled || !f.middleExtended) &&
      (f.ringCurled || !f.ringExtended)
    ) {
      return {
        gestureId: 'HELP',
        confidence: 94,
        definition: GESTURE_VOCABULARY.HELP,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'Index and pinky extended HELP/SOS sign detected',
      };
    }

    // 5. THANK YOU (🫰 Thumb and Index finger pinched, Middle/Ring/Pinky curled)
    if (
      f.thumbIndexPinch &&
      (f.middleCurled || !f.middleExtended) &&
      (f.ringCurled || !f.ringExtended) &&
      (f.pinkyCurled || !f.pinkyExtended)
    ) {
      return {
        gestureId: 'THANK_YOU',
        confidence: 94,
        definition: GESTURE_VOCABULARY.THANK_YOU,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'Thumb and index pinch THANK YOU gesture detected',
      };
    }

    const allFourFingersCurled =
      f.indexCurled &&
      f.middleCurled &&
      f.ringCurled &&
      f.pinkyCurled;

    // Thumb extended UP high above index MCP (p[5]) for a real Thumbs Up
    const isThumbExtendedUp =
      f.thumbDirectionY === 'up' &&
      (p[5].y - p[4].y > 0.30 || (f.thumbExtended && p[4].y < p[2].y - 0.30));

    // Thumb extended DOWN low below index MCP (p[5]) for a real Thumbs Down
    const isThumbExtendedDown =
      f.thumbDirectionY === 'down' &&
      (p[4].y - p[5].y > 0.30 || (f.thumbExtended && p[4].y > p[2].y + 0.30));

    // 6. YES (Fist + Thumb extended straight UP)
    if (allFourFingersCurled && isThumbExtendedUp) {
      return {
        gestureId: 'YES',
        confidence: 95,
        definition: GESTURE_VOCABULARY.YES,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'Thumbs up gesture detected',
      };
    }

    // 7. NO (Fist + Thumb extended straight DOWN)
    if (allFourFingersCurled && isThumbExtendedDown) {
      return {
        gestureId: 'NO',
        confidence: 92,
        definition: GESTURE_VOCABULARY.NO,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'Thumbs down sign detected',
      };
    }

    // 6. WATER ("W" hand sign: Index, Middle, Ring extended; Pinky curled)
    if (
      f.indexExtended &&
      f.middleExtended &&
      f.ringExtended &&
      (f.pinkyCurled || !f.pinkyExtended)
    ) {
      return {
        gestureId: 'WATER',
        confidence: 93,
        definition: GESTURE_VOCABULARY.WATER,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'Three-finger "W" sign detected',
      };
    }



    // 9. PAIN (Index finger extended alone pointing)
    if (
      f.indexExtended &&
      f.middleCurled &&
      f.ringCurled &&
      f.pinkyCurled
    ) {
      return {
        gestureId: 'PAIN',
        confidence: 90,
        definition: GESTURE_VOCABULARY.PAIN,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'Single index finger pointing gesture detected',
      };
    }

    // 10. BATHROOM ("T" sign: Thumb tucked under Index or Pinky extended alone "I" sign)
    if (
      f.pinkyExtended &&
      f.indexCurled &&
      f.middleCurled &&
      f.ringCurled
    ) {
      return {
        gestureId: 'BATHROOM',
        confidence: 88,
        definition: GESTURE_VOCABULARY.BATHROOM,
        isConfirmed: false,
        holdProgress: 0,
        reasoning: 'Pinky extended "I/T" bathroom sign detected',
      };
    }

    return {
      gestureId: 'UNKNOWN',
      confidence: 40,
      definition: GESTURE_VOCABULARY.UNKNOWN,
      isConfirmed: false,
      holdProgress: 0,
      reasoning: 'Landmarks present but below confidence threshold',
    };
  }
}
