# SignBridge — Real-Time Gesture-to-Voice Communication Platform

> *"Communication without barriers."*

---

## 🌟 Overview

**SignBridge** is a web-based, real-time assistive technology platform designed to bridge the communication gap between non-verbal individuals and the speaking/hearing public. 

Using browser webcam vision powered by **MediaPipe Hands** and a custom zero-dependency **TypeScript Geometric Classifier**, SignBridge translates everyday hand gestures into immediate spoken voice output via the **Web Speech Synthesis API**. In reverse, hearing individuals can speak into their microphone, which transcribes their speech live on-screen for the SignBridge user.

---

## 🚀 Key Features

1. **✋ 100% In-Browser Hand Landmark Tracking**
   - Renders 21 3D joint landmarks and hand skeleton overlays dynamically onto an HTML5 canvas at up to 60 FPS.
   - Zero camera video uploading; all computer vision processing occurs strictly locally inside the browser.

2. **🧠 Custom Geometric Classifier Engine**
   - Scale and distance-invariant coordinate normalization relative to wrist origin and palm length.
   - Evaluates 3D finger extension ratios, PIP joint angles, inter-digit pinches, and 3D palm normal vectors.
   - Temporal motion analyzer tracking 15-frame movement trajectories to distinguish static holds from waving/shaking gestures.

3. **🛡️ False-Positive Prevention & Speech Protection**
   - **0.5-Second Hold-to-Confirm Window**: Prevents accidental triggers by requiring continuous gesture stability before confirmation.
   - **Visual Hold Gauge**: Real-time radial/bar progress feedback ($0\% \to 100\%$).
   - **Smart Cooldown Lockout (2.2s)**: Suppresses duplicate continuous speech loops (e.g., prevents repeating "HELP HELP HELP").

4. **🔄 Two-Way Communication Bridge**
   - **Gesture ➔ Text ➔ Voice**: User performs gesture ➔ text displayed on screen ➔ spoken aloud via SpeechSynthesis.
   - **Voice ➔ Text**: Hearing person presses `🎙️ Speak to Respond` ➔ speech transcribed in real time ➔ appears as bubble in conversation timeline.

5. **🚨 Emergency Mode**
   - High-contrast, high-urgency interface with enlarged priority action cards (HELP, EMERGENCY, PAIN, STOP, WATER, YES, NO).
   - One-touch audio triggers alongside live webcam detection.

6. **🎮 Demo Mode — Judge Testing Simulator**
   - Full fallback simulator for hackathon judges or users without webcam access.
   - Lets judges test the complete recognition pipeline, confidence scoring, TTS speech output, and feed updates.

7. **🧠 Teach SignBridge (Stretch Feature)**
   - Personalized landmark snapshot recorder allowing users to record custom gesture templates saved to `localStorage`.
   - Distance-based template matcher recognizes personalized user gestures.

8. **📊 Technical Status Panel**
   - Live diagnostics for Camera state, Hand Tracking engine, Speech API, and FPS.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, TypeScript
- **Styling**: Tailwind CSS, Glassmorphic UI Design System, Lucide React Icons
- **Hand Tracking**: `@mediapipe/hands` / `@mediapipe/tasks-vision` (Browser WASM)
- **Classifier**: Custom TypeScript Geometric & Temporal Landmark Classifier
- **Audio Engine**: Web Speech API (`SpeechSynthesis` & `webkitSpeechRecognition`)
- **Persistence**: `localStorage` (Conversation history & learned templates)

---

## 📐 Architecture & Pipeline

```
[ Webcam Stream ]
       │
       ▼
[ MediaPipe 21 3D Landmarks ]
       │
       ▼
[ Landmark Normalizer ] (Scale & Wrist Origin Invariant)
       │
       ▼
[ Feature Extractor ] (Finger angles, Extension ratios, Palm Normal, Pinch)
       │
       ▼
[ Motion Analyzer ] (15-Frame Temporal Trajectory & Velocity)
       │
       ▼
[ Geometric Classifier ] (Rule Matching & Confidence Scoring)
       │
       ▼
[ Hold-to-Confirm & Cooldown Buffer ] (0.5s Hold / 2.2s Lockout)
       │
       ▼
 ┌─────┴─────────────────────────┐
 │                               │
 ▼                               ▼
[ Text Display & Subtitle ]   [ Web Speech TTS Audio Output ]
```

---

## 📖 Supported Gesture Vocabulary

| Gesture ID | Spoken Phrase | Geometric Pattern | Category |
| :--- | :--- | :--- | :--- |
| **HELLO** | "Hello! Nice to meet you." | Flat open palm facing camera with lateral wave. | Social |
| **HELP** | "I need help." | Solid upright fist gesture or fist over palm. | Emergency |
| **THANK YOU** | "Thank you very much." | Open flat hand tilted forward from chest. | Social |
| **YES** | "Yes, that is correct." | Closed fist with Thumb extended straight UP. | Essential |
| **NO** | "No, thank you." | Closed fist with Thumb extended DOWN or Index-Middle pinch. | Essential |
| **STOP** | "Please stop." | Open flat palm pushed straight toward camera. | Emergency |
| **WATER** | "I need water, please." | "W" sign (Index, Middle, Ring extended; Pinky curled). | Essential |
| **PAIN** | "I am in pain." | Index finger extended pointing. | Emergency |
| **EMERGENCY**| "Emergency! Please call for assistance!" | Open hand with spread fingers rapidly shaking. | Emergency |
| **BATHROOM** | "I need to use the bathroom." | Pinky extended ("I/T" sign) or shaking fist. | Essential |

---

## 🔒 Privacy & Safety

- **100% Local CV Processing**: All camera video frame analysis is executed locally inside your browser. No video frames, camera streams, or personal image data are uploaded to any server.
- **Model Asset Loading**: Model weights and WASM binary assets are loaded by the application at startup.

---

## ⚠️ Product Position & Limitations

- **Assistive Prototype**: SignBridge is an assistive communication prototype for essential everyday phrases. It is **not** a complete ASL or ISL sign language translator.
- **Environmental Dependencies**: Recognition reliability depends on proper webcam lighting, clear hand visibility, camera distance, and gesture consistency.
- **Non-Emergency Dispatch**: Emergency Mode is a visual and acoustic communication aid; it does **not** dial 911 or dispatch official emergency services.
- **Browser Compatibility**: Web Speech Recognition support varies across browsers (Chrome and Edge offer full native support).

---

## 💻 Local Setup & Installation

### Prerequisites
- Node.js v18+ and npm

### Installation Steps

1. **Clone Repository**
   ```bash
   git clone https://github.com/your-username/signbridge.git
   cd signbridge
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in Google Chrome or Microsoft Edge.

4. **Build Production Bundle**
   ```bash
   npm run build
   ```

---

## 🎥 Recommended Demo Video Sequence (60–90 Seconds)

1. **0–10s**: Present problem statement and introduction tagline.
2. **10–25s**: Open SignBridge dashboard, activate camera, perform `HELLO` and `WATER` gestures (showing live skeleton HUD, hold progress, and speech output).
3. **25–40s**: Show two-way conversation feed, then demonstrate `🎙️ Speak to Respond` voice input.
4. **40–55s**: Switch to 🚨 **Emergency Mode** and demonstrate instant touch & gesture triggers.
5. **55–70s**: Switch to 🎮 **Demo Mode** to show judge fallback testing without camera.
6. **70–80s**: Show 🧠 **Teach SignBridge** custom sign snapshot recorder.
7. **80–90s**: Conclude with tagline: *"SignBridge — Communication without barriers."*
