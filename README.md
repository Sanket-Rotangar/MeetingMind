# Meeting Mind

Meeting Mind turns raw meetings into structured, actionable output.

Upload audio or paste a transcript, then run an AI pipeline that:
- transcribes and diarizes speakers (AssemblyAI)
- classifies meeting type (OpenAI)
- extracts decisions, action items, summaries, and follow-ups
- generates export-ready content for Email, Slack, Notion, and follow-up agendas

## Screenshots

![Landing Page](./assets/landing-page.png)

![Features](./assets/features.png)

## Why this project

Meetings often end with unclear ownership and scattered notes. Meeting Mind creates a single flow from input to delivery-ready outputs so teams can move faster after every call.

## Core features

- Dual input modes: upload audio or paste transcript text
- Speaker diarization + optional speaker renaming before extraction
- Meeting-type aware extraction (standup, sprint planning, retrospective, 1-on-1, and more)
- Structured intelligence output:
  - summary
  - action items (owner, priority, deadline)
  - key decisions
  - follow-ups and open questions
- One-click export generation in multiple formats
- Public share page for extracted meeting output

## Tech stack

- Frontend: React 19, Vite, Tailwind CSS, Framer Motion, GSAP
- Backend: Node.js, Express
- AI + Speech: OpenAI (`gpt-4o-mini`) and AssemblyAI
- Data + Storage: Supabase Postgres + Supabase Storage

## Architecture overview

1. User uploads audio or pastes transcript
2. Backend creates meeting record in Supabase
3. Audio path: file goes to Supabase Storage, AssemblyAI handles transcription + diarization
4. OpenAI classifies meeting type and extracts structured data
5. Export prompts generate destination-specific output
6. Frontend renders summary, exports, and public share link

## Project structure

```text
MeetingMind/
|- assets/                  # README screenshots
|- backend/                 # Express API + AI pipeline + Supabase integration
|  |- config/
|  |- controllers/
|  |- middleware/
|  |- prompts/
|  |- routes/
|  |- services/
|  |- utils/
|  |- server.js
|  `- supabase_schema.sql
`- frontend/                # React app (landing, workspace, summary, exports, share)
   `- src/
```

## Local setup

### 1) Prerequisites

- Node.js 18+
- npm 9+
- Supabase project
- OpenAI API key
- AssemblyAI API key

### 2) Backend setup

```bash
cd backend
npm install
```

Create `backend/.env` with:
.env.example is present in the backend folder as a reference for required environment variables.

Set up database tables by running the SQL in `backend/supabase_schema.sql` inside your Supabase SQL Editor.

Start backend:

```bash
npm run dev
```

API health check:

```text
http://localhost:3001/api/health
```

### 3) Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

Note: API base URL is currently set in `frontend/src/api.js` as `http://localhost:3001/api`.

## Typical user flow

1. Open workspace and input meeting content (audio or text)
2. Wait for transcript readiness (audio path)
3. Optionally rename speakers
4. Run extraction
5. Review summary and action items
6. Generate exports and share publicly

## Current scope and notes

- Audio upload pipeline supports common formats (mp3, wav, ogg, webm, m4a, flac)
- Backend applies request-rate limiting and security middleware
- Public sharing is enabled after extraction
