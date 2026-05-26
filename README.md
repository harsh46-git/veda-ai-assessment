# VedaAI — AI Assessment Creator

A full-stack web application for teachers to create AI-generated question papers. Built for the VedaAI Full Stack Engineering hiring assignment.

> **Stack:** Next.js 14 (App Router) · TypeScript · Zustand · Tailwind · Bricolage Grotesque · Node.js · Express · MongoDB · Redis · BullMQ · Socket.io · Gemini 2.5-latest LLM

> **Design tokens pulled directly from the VedaAI Figma file** (`#FF5623` brand, `#303030` text, `#181818` CTA, pill-radius inputs, floating-card sidebar) using the Figma MCP connector — see `frontend/tailwind.config.ts`.

---

## Live Demo

- **Frontend (Vercel):** `https://vedaai-frontend.vercel.app` *(replace with your URL after deploy)*
- **Backend (Render):** `https://vedaai-backend.onrender.com` *(replace with your URL)*

---

## Architecture

```
┌─────────────────────┐
│  Next.js Frontend   │
│  - Zustand store    │
│  - Socket.io client │
│  - Tailwind UI      │
└──────────┬──────────┘
           │ REST + WebSocket
           ▼
┌─────────────────────┐         ┌──────────────┐
│  Express API        │◄────────│  MongoDB     │
│  - REST routes      │  Read/  │  (Atlas)     │
│  - Socket.io server │  Write  │  Assignments │
└──────────┬──────────┘         └──────────────┘
           │ enqueue
           ▼
┌─────────────────────┐         ┌──────────────┐
│  BullMQ Queue       │◄────────│  Redis       │
│  (Redis-backed)     │  job    │  (Upstash)   │
└──────────┬──────────┘  state  │  queue+cache │
           │                    │  pub/sub     │
           ▼                    └──────┬───────┘
┌─────────────────────┐                │
│  Worker (in-process)│                │
│  - Calls Grok LLM   │  publish ──────┘
│  - Parses JSON      │  progress
│  - Saves paper      │
└─────────────────────┘
```

### Generation flow

1. Teacher fills the **Create Assignment** form (subject, class, due date, question types with counts/marks, optional file upload, additional instructions).
2. `POST /api/assignments` → Mongo record created → BullMQ job enqueued in Redis → Mongo doc cached.
3. **Worker** picks up the job:
   - Marks assignment as `processing`.
   - Builds a structured prompt and calls the Gemini API.
   - Parses the JSON response (strips markdown fences, validates, normalizes difficulty values).
   - **Never renders raw LLM text** — always parses into the typed `QuestionPaper` schema first.
   - Publishes progress events to Redis pub/sub at each step (15% → 35% → 75% → 92% → 100%).
4. **Express API** subscribes to Redis pub/sub and **relays each event** to the right Socket.io room (`assignment:<id>`).
5. **Frontend** (subscribed via Socket.io) shows live progress in the `GenerationProgress` component and renders the final paper in `QuestionPaperView` when done.

---

## Project structure

```
vedaai/
├── frontend/                      ← Next.js 14 (App Router) + TS + Zustand + Tailwind
│   ├── src/
│   │   ├── app/                   ← Routes (App Router)
│   │   │   ├── layout.tsx
│   │   │   ├── globals.css
│   │   │   ├── page.tsx                          (→ /)
│   │   │   └── assignments/
│   │   │       ├── page.tsx                      (→ /assignments)
│   │   │       ├── new/page.tsx                  (→ /assignments/new)
│   │   │       └── [id]/page.tsx                 (→ /assignments/:id)
│   │   ├── components/
│   │   │   ├── layout/        ← Sidebar, Topbar, AppShell, MobileBottomNav, StoreInitializer
│   │   │   ├── assignments/   ← AssignmentsList, AssignmentCard, EmptyState
│   │   │   ├── form/          ← CreateAssignmentForm, FileUpload, NumberStepper, QuestionTypeRow
│   │   │   ├── output/        ← QuestionPaperView, DifficultyBadge, GenerationProgress
│   │   │   └── ui/            ← VedaAILogo, icons
│   │   ├── store/             ← Zustand store (useAssignmentStore)
│   │   ├── hooks/             ← useSocket
│   │   ├── lib/               ← api.ts (axios client), validation.ts
│   │   └── types/             ← Shared TS types
│   ├── tailwind.config.ts     ← Custom palette matching Figma (cream/beige + orange brand)
│   └── package.json
│
├── backend/                       ← Node + Express + TS + Mongoose + BullMQ
│   ├── src/
│   │   ├── index.ts           ← Server bootstrap (Express + Socket.io + worker)
│   │   ├── config/            ← Env config
│   │   ├── routes/            ← REST endpoints
│   │   ├── services/          ← Mongo, Redis, queue, aiService, cache, socketEmitter
│   │   ├── middleware/        ← Zod validation
│   │   ├── models/            ← Assignment (Mongoose)
│   │   ├── workers/           ← BullMQ generation worker
│   │   └── types/             ← Shared TS types
│   ├── render.yaml            ← Render.com deploy config
│   └── package.json
│
└── README.md
```

---

## Prerequisites

You'll need **free-tier accounts** for these (no credit card required for any of them):

| Service | Purpose | Sign-up |
|---|---|---|
| **MongoDB Atlas** | Database | https://www.mongodb.com/cloud/atlas/register |
| **Upstash Redis** | Queue + cache + pub/sub | https://console.upstash.com |
| **Google Gemini** | LLM | https://aistudio.google.com/ |
| **Vercel** | Frontend deploy | https://vercel.com |
| **Render** | Backend deploy | https://render.com |

And locally:

- **Node.js 18+** (https://nodejs.org)

---

## Local development setup

### 1. Get your service URLs

**MongoDB Atlas:**
1. Create a free M0 cluster → wait ~3 minutes
2. Database Access → Add user (username + password)
3. Network Access → Add IP `0.0.0.0/0` (for dev)
4. Connect → Drivers → Copy connection string  
   → `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/vedaai`

**Upstash Redis:**
1. Create database → Free tier → any region
2. Open the database → "Connect to your database"
3. Copy the **Redis URL** (looks like `rediss://default:<password>@<host>:<port>`)

**Grok API:**
1. Go to https://console.x.ai → API Keys → Create new key
2. Copy the key (starts with `xai-…`)

### 2. Backend

```bash
cd backend
cp .env.example .env
# Open .env in your editor and paste:
#   MONGODB_URI=mongodb+srv://...
#   REDIS_URL=rediss://default:...@...
#   LLM_API_KEY=xai-...
npm install
npm run dev
```

Backend runs on **http://localhost:4000**.

You should see:
```
[mongo] connected
[redis] connected
[socket] server initialized
[socket] subscribed to 3 Redis channels
[server] BullMQ worker started in-process
[server] VedaAI API listening on http://localhost:4000
```

### 3. Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:3000**.

Visit http://localhost:3000 → you should land on the Assignments empty state.

---

## Deployment

### Backend → Render.com

1. Push the whole `vedaai/` folder to a GitHub repo.
2. Go to Render dashboard → New → Web Service → connect your repo.
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Plan:** Free
4. Add environment variables (Settings → Environment):
   - `MONGODB_URI` — your Atlas URI
   - `REDIS_URL` — your Upstash URL
   - `LLM_API_KEY` — your Gemini key
   - `LLM_BASE_URL` — `https://api.x.ai/v1`
   - `LLM_MODEL` — `gemini-2.5-latest`
   - `FRONTEND_URL` — your Vercel URL (set after deploying frontend)
   - `NODE_ENV` — `production`
5. Deploy.

> **Note on Render's free tier:** services sleep after 15 minutes of inactivity. The first request after sleep takes ~30s to wake up.

### Frontend → Vercel

1. Vercel dashboard → New Project → import the same repo.
2. Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Next.js (auto-detected)
3. Environment variable:
   - `NEXT_PUBLIC_API_URL` — your Render backend URL (e.g. `https://vedaai-backend.onrender.com`)
4. Deploy.

After both are deployed, **come back to Render** and set `FRONTEND_URL` to the Vercel URL so CORS works.

---

## API endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/api/assignments` | List all assignments |
| `GET` | `/api/assignments/:id` | Get single assignment (Redis cached, 5min TTL) |
| `GET` | `/api/assignments/:id/status` | Lightweight status poll (fallback for WebSocket) |
| `POST` | `/api/assignments` | Create + enqueue generation job |
| `POST` | `/api/assignments/:id/regenerate` | Re-run generation for an existing assignment |
| `DELETE` | `/api/assignments/:id` | Delete assignment |

### WebSocket events (Socket.io)

**Client → Server:**
- `subscribe { assignmentId }` — join updates for a specific assignment
- `unsubscribe { assignmentId }` — leave

**Server → Client:**
- `job:progress { assignmentId, status, progress, label }`
- `job:complete { assignmentId, paper }`
- `job:error { assignmentId, error }`

---

## Approach & design decisions

### Why Next.js App Router?
Per the spec. App Router gives us file-based routing, RSC where useful, and `next/font` for Google Fonts without layout shift.

### Why Zustand over Redux?
Spec allowed either. Zustand has less boilerplate and the store is intentionally split into clear slices (list / activeId / progress / form). Hooks-only API works perfectly with App Router's client components.

### Why BullMQ + Redis pub/sub instead of doing the LLM call in the request?
1. **Resilience** — LLM calls can be slow (5-20s) and flaky. Keeping them out of the request prevents timeouts and lets us retry.
2. **Spec requirement** — BullMQ + Redis + WebSocket was explicitly required.
3. **Scalability** — multiple worker processes can pull from the same queue.

### Why Redis pub/sub between the worker and the Express server?
Because the worker process and the API process can be **different processes** (or even different machines). The pub/sub channel decouples them: the worker publishes events without knowing about Socket.io rooms, and the API process forwards them to the right rooms.

For this assignment I run them **in the same process** (Render free tier = one service), but the architecture supports splitting them.

### How is "don't render raw LLM response" handled?
`aiService.ts`:
1. Sends a strict JSON-only prompt.
2. Strips markdown fences and extracts the first `{…}` block if the model adds prose.
3. Parses with `JSON.parse`.
4. **Normalizes every field** (difficulty enum, marks coercion, IDs assigned server-side).
5. Throws if parsing fails or zero questions returned — the worker catches and marks the job failed.

The frontend **only** consumes the typed `QuestionPaper` object — it never sees the raw model output.

### Why a custom number stepper for question count/marks?
Native `<input type="number">` allows free-typing of negative/zero/decimal values, which the spec explicitly forbids ("no empty / negative values"). The `NumberStepper` component enforces `min=1` and clamps on both buttons and the typed input.

### Caching
`GET /api/assignments/:id` writes to Redis with a 5-minute TTL. Writes (`POST`, `PUT`, `DELETE`, regenerate, worker updates) invalidate the cache key.

### PDF export
`QuestionPaperView` uses `html2canvas` + `jsPDF` (dynamically imported on click to keep the bundle small) to capture the paper section as a multi-page PDF. The paper is styled to print well — Georgia-style serif headings, proper spacing, no UI chrome.

---

## What's implemented vs. the spec

| Requirement | Status |
|---|---|
| Next.js + TypeScript | ✅ |
| Zustand state management | ✅ |
| WebSocket (Socket.io) | ✅ |
| File upload (PDF/text/image, optional) | ✅ |
| Due date with validation | ✅ |
| Question types with count + marks | ✅ |
| Additional instructions | ✅ |
| No empty / negative values | ✅ (custom stepper + Zod) |
| AI generates sections, questions, difficulty, marks | ✅ |
| Never render raw LLM response | ✅ (parsed + normalized) |
| Node.js + Express + TypeScript | ✅ |
| MongoDB | ✅ (Mongoose) |
| Redis | ✅ (queue + cache + pub/sub) |
| BullMQ | ✅ |
| WebSocket real-time updates | ✅ |
| Structured output page (school header, sections, student info) | ✅ |
| Difficulty badges | ✅ |
| Mobile responsive | ✅ |
| **Bonus:** PDF download | ✅ |
| **Bonus:** Regenerate | ✅ |
| **Bonus:** Difficulty highlighted with badges | ✅ |
| **Bonus:** Redis caching | ✅ |

---

## Troubleshooting

**"LLM_API_KEY is not configured"** → Set it in `backend/.env`.

**Mongo connection error** → Check the Atlas IP allowlist (`0.0.0.0/0` for dev) and that the password in the URI is URL-encoded.

**Redis connection error** → Upstash gives you a `rediss://` URL (note the double `s` for TLS). Use exactly what they show.

**Worker stuck / no progress events** → Open Upstash console and confirm Redis is receiving connections. Both API and worker must point at the **same** Redis URL.

**Generation completes but frontend doesn't update** → Check browser devtools → Network → WS. The Socket.io connection should be open. If not, verify `NEXT_PUBLIC_API_URL` matches the backend URL (no trailing slash).

---

## License & Author

Built by Harsh for the VedaAI Full Stack Engineering hiring round. May 2026.
