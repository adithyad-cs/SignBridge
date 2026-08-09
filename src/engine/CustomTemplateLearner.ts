import { Point3D, LearnedTemplate, RecognitionResult } from '../types';
import { LandmarkNormalizer, dist3D } from './LandmarkNormalizer';

const LOCAL_STORAGE_KEY = 'signbridge_custom_templates_v1';

export class CustomTemplateLearner {
  private templates: LearnedTemplate[] = [];

  constructor() {
    this.loadFromStorage();
  }

  public loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        this.templates = JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to load custom gesture templates from localStorage', e);
      this.templates = [];
    }
  }

  public saveToStorage(): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(this.templates));
    } catch (e) {
      console.error('Failed to save custom gesture templates', e);
    }
  }

  public getTemplates(): LearnedTemplate[] {
    return this.templates;
  }

  public addTemplate(label: string, phrase: string, emoji: string, rawLandmarks: Point3D[]): LearnedTemplate | null {
    if (!rawLandmarks || rawLandmarks.length < 21) return null;

    const { landmarks: norm } = LandmarkNormalizer.normalize(rawLandmarks);
    if (!norm || norm.length < 21) return null;

    const newTemplate: LearnedTemplate = {
      id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      label: label.toUpperCase(),
      phrase: phrase || label,
      emoji: emoji || '🧠',
      normalizedLandmarks: norm,
      createdAt: Date.now(),
    };

    this.templates.push(newTemplate);
    this.saveToStorage();
    return newTemplate;
  }

  public deleteTemplate(id: string): void {
    this.templates = this.templates.filter((t) => t.id !== id);
    this.saveToStorage();
  }

  public classifyCustom(normLandmarks: Point3D[]): RecognitionResult | null {
    this.loadFromStorage();
    if (this.templates.length === 0 || !normLandmarks || normLandmarks.length < 21) {
      return null;
    }

    let bestMatch: LearnedTemplate | null = null;
    let minDistance = Infinity;

    for (const template of this.templates) {
      if (!template.normalizedLandmarks || template.normalizedLandmarks.length < 21) continue;

      let totalDist = 0;
      for (let i = 0; i < 21; i++) {
        totalDist += dist3D(normLandmarks[i], template.normalizedLandmarks[i]);
      }
      const avgDist = totalDist / 21;

      if (avgDist < minDistance) {
        minDistance = avgDist;
        bestMatch = template;
      }
    }

    // Distance threshold: if average landmark distance is small enough (< 0.45), match!
    if (bestMatch && minDistance < 0.45) {
      const confidence = Math.min(98, Math.round((1 - minDistance / 0.45) * 40 + 60));
      return {
        gestureId: bestMatch.label as GestureId,
        confidence,
        definition: {
          id: bestMatch.label as GestureId,
          label: bestMatch.label,
          phrase: bestMatch.phrase,
          emoji: bestMatch.emoji,
          category: 'essential',
          description: `Custom taught gesture: ${bestMatch.label}`,
        },
        isConfirmed: false,
        holdProgress: 0,
        reasoning: `Matched taught gesture "${bestMatch.label}" (${confidence}% similarity)`,
      };
    }

    return null;
  }
}
