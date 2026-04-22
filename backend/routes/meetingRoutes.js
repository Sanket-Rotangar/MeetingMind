/**
 * routes/meetingRoutes.js
 * ─────────────────────────────────────────────────
 * Express router for all meeting-related endpoints.
 *
 * Route map:
 *   POST   /api/meetings/text           → paste transcript
 *   POST   /api/meetings/audio          → upload audio file
 *   GET    /api/meetings/:id/status     → poll transcription
 *   PATCH  /api/meetings/:id/speakers   → rename speakers
 *   POST   /api/meetings/:id/extract    → trigger Gemini pipeline
 *   POST   /api/meetings/:id/export     → generate export
 *   GET    /api/meetings/:id            → full meeting data
 *   GET    /api/meetings/share/:shareToken → public shared view
 *
 * Design decision: The share route uses /share/:shareToken rather
 * than /:id/share to avoid UUID ambiguity (both id and shareToken
 * are UUIDs, and Express would confuse the route patterns).
 */

const express = require('express');
const multer = require('multer');
const asyncHandler = require('../middleware/asyncHandler');
const meetingController = require('../controllers/meetingController');

const router = express.Router();

// Multer config: store files in memory (we upload to Supabase, not local disk)
// Max 200MB file size
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 200 * 1024 * 1024, // 200MB
  },
  fileFilter: (req, file, cb) => {
    // Accept common audio MIME types
    const allowedMimeTypes = [
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/x-wav',
      'audio/ogg',
      'audio/webm',
      'audio/mp4',
      'audio/m4a',
      'audio/x-m4a',
      'audio/flac',
      'application/octet-stream', // Curl and some clients don't detect MIME correctly
    ];

    // Also check by file extension as a fallback
    const allowedExtensions = ['.mp3', '.wav', '.ogg', '.webm', '.mp4', '.m4a', '.flac', '.aac'];
    const ext = (file.originalname || '').toLowerCase().slice(file.originalname.lastIndexOf('.'));

    if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported audio format: ${file.mimetype} (${ext}). Supported: MP3, WAV, OGG, WebM, M4A, FLAC`));
    }
  },
});

// ── Text transcript flow ───────────────────────
router.post('/text', asyncHandler(meetingController.createFromText));

// ── Audio upload flow ──────────────────────────
router.post('/audio', upload.single('audio'), asyncHandler(meetingController.createFromAudio));

// ── Transcription polling ──────────────────────
router.get('/:id/status', asyncHandler(meetingController.getTranscriptionStatus));

// ── Speaker renaming ───────────────────────────
router.patch('/:id/speakers', asyncHandler(meetingController.updateSpeakers));

// ── Gemini extraction pipeline ─────────────────
router.post('/:id/extract', asyncHandler(meetingController.extractMeetingData));

// ── On-demand exports ──────────────────────────
router.post('/:id/export', asyncHandler(meetingController.exportMeetingData));

// ── Full meeting data ──────────────────────────
router.get('/:id', asyncHandler(meetingController.getMeeting));

// ── Public shared view ─────────────────────────
// Note: This is under /share/:shareToken to avoid route conflicts with /:id
router.get('/share/:shareToken', asyncHandler(meetingController.getSharedMeeting));

module.exports = router;
