-- ═══════════════════════════════════════════════════════════════
-- Meeting Mind — Database Schema
-- ═══════════════════════════════════════════════════════════════
-- Run this in Supabase SQL Editor (https://app.supabase.com → SQL)
-- This creates both tables with proper types, defaults, and indexes.
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID extension (usually already enabled in Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── meetings table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS meetings (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  title           TEXT,                           -- Auto-generated from Gemini if blank
  raw_transcript  TEXT,                           -- Full transcript (pasted or from AssemblyAI)
  speaker_map     JSONB NOT NULL DEFAULT '{}'::JSONB,  -- e.g. {"Speaker A": "Rahul", "Speaker B": "Priya"}
  assembly_transcript_id TEXT,                    -- AssemblyAI job ID for polling
  meeting_type    TEXT,                           -- standup, retro, client_call, etc.
  extracted_data  JSONB,                          -- Full Gemini extraction output
  share_token     UUID NOT NULL DEFAULT uuid_generate_v4(), -- For public shareable link
  is_public       BOOLEAN NOT NULL DEFAULT FALSE  -- Whether the share link is active
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_meetings_share_token ON meetings(share_token);
CREATE INDEX IF NOT EXISTS idx_meetings_created_at ON meetings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_meetings_is_public ON meetings(is_public) WHERE is_public = TRUE;

-- ── audio_uploads table ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audio_uploads (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  meeting_id       UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  file_url         TEXT NOT NULL,                  -- Supabase Storage public URL
  duration_seconds INTEGER,                        -- Filled after transcription completes
  status           TEXT NOT NULL DEFAULT 'uploading'
                   CHECK (status IN ('uploading', 'transcribing', 'ready', 'failed'))
);

-- Index for looking up uploads by meeting
CREATE INDEX IF NOT EXISTS idx_audio_uploads_meeting_id ON audio_uploads(meeting_id);

-- ═══════════════════════════════════════════════════════════════
-- Optional: Enable Row Level Security (RLS)
-- For a hackathon, we use service-role key so RLS is bypassed.
-- If you add auth later, enable these:
-- ═══════════════════════════════════════════════════════════════
-- ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE audio_uploads ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Public read for shared meetings" ON meetings
--   FOR SELECT USING (is_public = TRUE);
