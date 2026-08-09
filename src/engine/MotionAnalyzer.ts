import { Point3D } from '../types';

export class MotionAnalyzer {
  private history: Point3D[] = [];
  private readonly maxHistoryLength = 15;

  public addFrame(wrist: Point3D): void {
    if (!wrist) return;
    this.history.push({ ...wrist });
    if (this.history.length > this.maxHistoryLength) {
      this.history.shift();
    }
  }

  public getMotionScore(): number {
    if (this.history.length < 3) return 0;

    let totalDelta = 0;
    for (let i = 1; i < this.history.length; i++) {
      const prev = this.history[i - 1];
      const curr = this.history[i];
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      totalDelta += Math.sqrt(dx * dx + dy * dy);
    }

    const avgSpeed = totalDelta / (this.history.length - 1);
    // Multiply speed factor to scale to 0-3 range
    return Math.min(3, avgSpeed * 50);
  }

  public clear(): void {
    this.history = [];
  }
}
