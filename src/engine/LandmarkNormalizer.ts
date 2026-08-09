import { Point3D } from '../types';

export interface NormalizedData {
  landmarks: Point3D[];
  wrist: Point3D;
  palmLength: number;
  isNormalized: boolean;
}

export function dist3D(p1: Point3D, p2: Point3D): number {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  const dz = (p1.z || 0) - (p2.z || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function angle3D(p1: Point3D, p2: Point3D, p3: Point3D): number {
  const v1 = { x: p1.x - p2.x, y: p1.y - p2.y, z: (p1.z || 0) - (p2.z || 0) };
  const v2 = { x: p3.x - p2.x, y: p3.y - p2.y, z: (p3.z || 0) - (p2.z || 0) };

  const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
  const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y + v1.z * v1.z);
  const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y + v2.z * v2.z);

  if (mag1 * mag2 === 0) return 0;
  const cosAngle = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
  return (Math.acos(cosAngle) * 180) / Math.PI;
}

export class LandmarkNormalizer {
  public static normalize(rawLandmarks: Point3D[]): NormalizedData {
    if (!rawLandmarks || rawLandmarks.length < 21) {
      return {
        landmarks: [],
        wrist: { x: 0, y: 0, z: 0 },
        palmLength: 1,
        isNormalized: false,
      };
    }

    const wrist = rawLandmarks[0];
    const middleMcp = rawLandmarks[9];
    
    // Scale invariant distance (wrist to middle MCP)
    let palmLength = dist3D(wrist, middleMcp);
    if (palmLength < 0.001) palmLength = 1;

    const normalized: Point3D[] = rawLandmarks.map((p) => ({
      x: (p.x - wrist.x) / palmLength,
      y: (p.y - wrist.y) / palmLength,
      z: ((p.z || 0) - (wrist.z || 0)) / palmLength,
    }));

    return {
      landmarks: normalized,
      wrist,
      palmLength,
      isNormalized: true,
    };
  }
}
