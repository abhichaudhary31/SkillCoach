# SkillSnap Coach

> Offline-first PWA for frontline worker microlearning "in the flow of work"

**SkillSnap Coach** is a hackathon prototype demonstrating AI-powered, on-demand microlearning for frontline workers. Upload a photo of a task (or skip), select a skill, and get instant, speakable guidance with safety checks, teach-back validation, and offline caching.

---

## 🎯 High-Level Concept

Workers select a station/skill (via QR scan, manual code entry, or demo list), optionally upload a photo from their device, and receive:

1. **SkillCard**: Step-by-step instructions with "say/do/why", watch-outs, and teach-back questions
2. **Optional Detections**: Bounding-box overlays highlighting risks (ladder placement, PPE, shelf issues, etc.)
3. **Text-to-Speech**: Read the entire skillcard aloud for hands-free learning
4. **Offline Support**: Cached skillcards work without network; completion records stored locally

---

## 🛠 Tech Stack

### Monorepo Structure

```
skillsnap-coach/
├── server/          # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── index.ts        # Express server
│   │   ├── gemini.ts       # Gemini API integration
│   │   ├── schemas.ts      # Zod schemas
│   │   ├── prompts.ts      # System/user prompts
│   │   ├── fallbacks.ts    # Canned skillcards
│   │   └── detectionLabels.ts
│   └── package.json
├── web/             # React + Vite + TypeScript + PWA
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   ├── types.ts
│   │   ├── storage.ts      # localforage (IndexedDB)
│   │   ├── utils.ts        # TTS, image compression, fuzzy match
│   │   └── api.ts
│   └── package.json
└── package.json     # Root workspace
```

### Key Technologies

- **Server**: Express, `@google/generative-ai`, Zod, `zod-to-json-schema`, rate limiting
- **Web**: React, Vite, `vite-plugin-pwa`, `localforage`, `browser-image-compression`
- **AI**: Google Gemini 2.0 Flash (configurable) with structured JSON outputs
- **Offline**: Service worker (Workbox) + IndexedDB caching
- **TTS**: Web Speech API (`speechSynthesis`)

---

## 📦 Setup

### Prerequisites

- **Node.js** 18+ and npm
- **Gemini API Key**: Get one from [Google AI Studio](https://ai.google.dev/)

### Installation

1. **Clone or extract this repo**:

   ```bash
   cd skillsnap-coach
   ```

2. **Install dependencies** (monorepo uses npm workspaces):

   ```bash
   npm install
   ```

   This installs dependencies for both `server/` and `web/`.

3. **Configure environment**:

   Copy `.env.example` in `server/`:

   ```bash
   cd server
   cp .env.example .env
   ```

   Edit `server/.env`:

   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   GEMINI_MODEL=gemini-2.0-flash-exp
   PORT=5174
   ```

### Running Locally

From the **root** directory:

```bash
npm run dev
```

This starts both:

- **Server** on [http://localhost:5174](http://localhost:5174)
- **Web** on [http://localhost:5173](http://localhost:5173)

The web app proxies `/api/*` requests to the server.

Open **http://localhost:5173** in your browser.

---

## 🎬 Demo Script

### 1. Select Role & Skill

1. **Choose a role**: Construction, Retail, or Healthline
2. **Pick a skill** from the dropdown (e.g., "Ladder Setup Quick Safety Check") or manually enter a code like `LADDER_001`

### 2. Upload Photo (Optional)

- Click the upload zone or drag-and-drop an image
- The app compresses it to ≤1024px and ≤600KB
- If camera access is blocked, use file picker (desktop) or gallery (mobile)

### 3. Generate SkillCard

- Click **"Generate SkillCard"**
- The server calls Gemini with:
  - Structured output (JSON schema enforced)
  - Image analysis (if provided)
  - Role-specific prompts
- You'll see:
  - **Title** and estimated time
  - **Steps** (say/do/why)
  - **Watch-Outs** (issue/why/fix)
  - **When to Escalate**
  - **Optional Detections** (bounding boxes + risk levels)

### 4. Read Aloud

- Click **"🔊 Read Aloud"** to hear the skillcard via TTS
- The browser speaks title, steps, watch-outs, and teach-back prompt
- Click again to stop

### 5. Teach-Back

- Answer the teach-back question in the text box
- Click **"Check Answer"**
- Fuzzy matching validates your response against the expected answer
- See pass/fail feedback with rubric

### 6. Mark Complete

- Click **"Mark Complete"** to log the completion offline
- The record (timestamp, answer, pass/fail) is saved in IndexedDB

### 7. Offline Mode

- Turn off your network
- Previously generated skillcards are cached
- Generate again for the same skill → instant cached response
- Completion records queue for later sync (demo stores locally)

---

## 🔒 Security & Reliability

- **No Image Persistence**: Uploaded images are processed in-memory only; never saved to disk
- **Rate Limiting**: 50 requests per IP per 15 minutes
- **Payload Size**: Images rejected if >2MB
- **Disclaimers**: Every skillcard includes: _"Training aid only. Follow site SOPs. Escalate to supervisor when unsure."_
- **Non-Medical**: Healthline skills are policy reminders, not patient-specific advice

---

## 📋 Demo Skills

| Role          | Skill ID            | Description                       |
|---------------|---------------------|-----------------------------------|
| Construction  | `LADDER_001`        | Ladder Setup Quick Safety Check   |
| Construction  | `PPE_001`           | PPE Check Reminder                |
| Retail        | `SHELF_FIFO_001`    | Restock with FIFO Rotation        |
| Retail        | `SHELF_FACE_001`    | Front-Facing and Tidy Shelf       |
| Healthline    | `HAND_HYGIENE_001`  | Hand Hygiene Reminder             |
| Healthline    | `PPE_DONDOFF_001`   | PPE Don/Doff Reminder             |

---

## 🚀 API Endpoints

### `POST /api/skillcard`

Generate a skillcard (text-only or with image).

**Request**:

```json
{
  "skillId": "LADDER_001",
  "role": "construction",
  "locale": "en-US",
  "imageBase64": "data:image/jpeg;base64,...",
  "context": { "site": "Building A", "shift": "morning" }
}
```

**Response**: `SkillCard` JSON

### `POST /api/detections`

Generate bounding-box detections from image.

**Request**:

```json
{
  "skillId": "LADDER_001",
  "role": "construction",
  "imageBase64": "data:image/jpeg;base64,..."
}
```

**Response**: `Detections` JSON (normalized boxes 0–1000)

### `POST /api/analyze`

Convenience endpoint: calls both `/skillcard` and `/detections` in one request.

**Response**:

```json
{
  "skillcard": { ... },
  "detections": { ... }  // optional
}
```

---

## 🧪 Testing & Validation

### Type Checking

```bash
npm run typecheck
```

Runs `tsc --noEmit` in both workspaces.

### Linting

```bash
npm run lint
```

Runs ESLint in both server and web.

### Manual Testing

1. **Offline Test**:
   - Generate a skillcard
   - Open DevTools → Network → Offline
   - Generate the same skill → should load from cache
2. **TTS Test**: Use "Read Aloud" and verify audio output
3. **Teach-Back**: Try correct/incorrect answers → check pass/fail logic
4. **Image Upload**: Drag-drop, file picker, large files (>2MB) → should reject

---

## 📐 Architecture

### Gemini Integration

- **Structured Outputs**: Uses `responseMimeType: "application/json"` + `responseSchema` (converted from Zod)
- **Retry Logic**: If JSON invalid, retry once with fix prompt; fallback to canned skillcard if still invalid
- **Fallbacks**: Six pre-written skillcards (one per demo skill) ensure demo never fails

### Offline Strategy

- **Service Worker**: Vite PWA plugin with Workbox
- **IndexedDB**: `localforage` stores:
  - Last 10 skillcards (keyed by role+skillId)
  - Completion records (keyed by timestamp)
- **Cache-First**: App checks `navigator.onLine`; if offline, loads from IndexedDB

### Image Processing

1. Browser compresses image (`browser-image-compression`) → max 1024px, ~600KB
2. Converts to base64 data URL
3. Sends to server (rejected if >2MB)
4. Server extracts base64 and passes to Gemini as `inlineData`
5. **No server-side storage**

### TTS

- Uses browser's `speechSynthesis`
- Concatenates title + steps + watch-outs + teach-back prompt
- Adjustable rate/pitch (default 0.9 / 1.0)

### Teach-Back Validation

- **Fuzzy Match**: Normalizes user answer and expected answer (lowercase, remove punctuation)
- Checks if ≥50% of expected words appear in user answer
- Pass/fail displayed with rubric

---

## 🛑 Limitations & Next Steps

### Current Limitations

- **No Live Camera**: Only file picker/drag-drop (camera access often blocked in demos)
- **QR Decoding**: Not implemented (would require `jsQR` library on uploaded image)
- **No Sync**: Completion records stay local (no backend sync)
- **No Multilingual**: Prompts are English; locale param exists but not fully utilized
- **No Supervisor Mode**: No approval workflow or reporting dashboard

### Next Steps (Post-Hackathon)

1. **Live Camera QR Scan**: Use `jsQR` to decode QR from camera or uploaded image
2. **Backend Sync**: POST completion records to `/api/completions` when online
3. **Multilingual**: Extend prompts with locale-specific templates (Spanish, Hindi, etc.)
4. **Supervisor Dashboard**: View completion stats, flag high-risk detections
5. **Voice Input**: Use Web Speech API `SpeechRecognition` for teach-back answers
6. **Enhanced Detections**: Draw bounding boxes on image preview (canvas overlay)
7. **Analytics**: Track skill usage, pass rates, time-to-complete
8. **Mobile App**: Package as Capacitor/Electron for native features

---

## 📄 License

MIT (or specify your license)

---

## 👥 Contributors

Built for [Hackathon Name] by [Your Name/Team]

---

## 🙏 Acknowledgments

- **Google Gemini**: Multimodal AI with structured outputs
- **Vite + React**: Fast dev experience
- **Workbox**: Offline-first PWA
- **Zod**: Runtime validation + schema generation

---

**Questions?** Open an issue or reach out to [your contact].

Happy learning in the flow of work! 📚⚡
