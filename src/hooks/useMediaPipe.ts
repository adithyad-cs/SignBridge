import { useEffect, useRef, useState, useCallback } from 'react';
import { Point3D } from '../types';

// Skeleton joint pairs (21 landmark connections)
export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [9, 13], [13, 14], [14, 15], [15, 16],// Ring
  [13, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [0, 17]                               // Palm base
];

export interface UseMediaPipeOptions {
  onLandmarks: (landmarks: Point3D[]) => void;
  active: boolean;
}

export function useMediaPipe({ onLandmarks, active }: UseMediaPipeOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [cameraState, setCameraState] = useState<'active' | 'starting' | 'error' | 'off'>('off');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [handTrackingState, setHandTrackingState] = useState<'detecting' | 'searching' | 'idle'>('idle');
  const [fps, setFps] = useState<number>(0);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handsRef = useRef<any>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const frameCountRef = useRef<number>(0);

  // Draw 21 Skeleton Landmarks onto HTML5 Canvas
  const drawLandmarks = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number, landmarks: Point3D[]) => {
    ctx.clearRect(0, 0, width, height);

    if (!landmarks || landmarks.length < 21) return;

    // 1. Draw Skeleton Lines
    ctx.strokeStyle = '#6366f1'; // Indigo-500
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
      const start = landmarks[startIdx];
      const end = landmarks[endIdx];
      if (!start || !end) continue;

      ctx.beginPath();
      ctx.moveTo(start.x * width, start.y * height);
      ctx.lineTo(end.x * width, end.y * height);
      ctx.stroke();
    }

    // 2. Draw Joint Points
    for (let i = 0; i < landmarks.length; i++) {
      const p = landmarks[i];
      const x = p.x * width;
      const y = p.y * height;

      // Special highlight for fingertips (4, 8, 12, 16, 20) and Wrist (0)
      const isTip = [4, 8, 12, 16, 20].includes(i);
      const isWrist = i === 0;

      ctx.beginPath();
      ctx.arc(x, y, isTip ? 6 : isWrist ? 7 : 4, 0, 2 * Math.PI);
      ctx.fillStyle = isTip ? '#ec4899' : isWrist ? '#10b981' : '#818cf8'; // Pink fingertips, Green wrist
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }, []);

  // Initialize MediaPipe Hands & Camera Stream
  useEffect(() => {
    if (!active) {
      setCameraState('off');
      setHandTrackingState('idle');
      return;
    }

    let isMounted = true;
    setCameraState('starting');

    async function initMediaPipe() {
      try {
        // Load MediaPipe Hands dynamically from CDN or NPM window object
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const windowObj = window as any;

        if (!windowObj.Hands) {
          // Load CDN scripts if not preloaded
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
            script.crossOrigin = 'anonymous';
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load MediaPipe script'));
            document.head.appendChild(script);
          });
        }

        if (!isMounted) return;

        const Hands = windowObj.Hands;
        const hands = new Hands({
          locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6,
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        hands.onResults((results: any) => {
          if (!isMounted) return;

          // FPS counter
          frameCountRef.current++;
          const now = performance.now();
          if (now - lastTimeRef.current >= 1000) {
            setFps(Math.round((frameCountRef.current * 1000) / (now - lastTimeRef.current)));
            frameCountRef.current = 0;
            lastTimeRef.current = now;
          }

          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d');

          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const rawLandmarks: Point3D[] = results.multiHandLandmarks[0];
            setHandTrackingState('detecting');

            if (canvas && ctx) {
              drawLandmarks(ctx, canvas.width, canvas.height, rawLandmarks);
            }
            onLandmarks(rawLandmarks);
          } else {
            setHandTrackingState('searching');
            if (canvas && ctx) {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
            onLandmarks([]);
          }
        });

        handsRef.current = hands;

        // Start Webcam stream
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user',
          },
        });

        if (!isMounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraState('active');

          // Process Frame Loop
          const processFrame = async () => {
            if (!isMounted) return;
            if (videoRef.current && handsRef.current && videoRef.current.readyState >= 2) {
              try {
                await handsRef.current.send({ image: videoRef.current });
              } catch {
                // Ignore transient frame errors
              }
            }
            animFrameRef.current = requestAnimationFrame(processFrame);
          };

          processFrame();
        }
      } catch (err: any) {
        console.error('Camera or MediaPipe initialization error:', err);
        if (isMounted) {
          setCameraState('error');
          setErrorMessage(err.message || 'Camera permission denied or camera not found.');
        }
      }
    }

    initMediaPipe();

    return () => {
      isMounted = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
      if (handsRef.current) {
        try {
          handsRef.current.close();
        } catch {
          // ignore
        }
      }
    };
  }, [active, drawLandmarks, onLandmarks]);

  return {
    videoRef,
    canvasRef,
    cameraState,
    errorMessage,
    handTrackingState,
    fps,
  };
}
