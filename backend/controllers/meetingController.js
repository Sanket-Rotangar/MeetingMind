/**
 * controllers/meetingController.js
 * ─────────────────────────────────────────────────
 * Orchestrates the meeting lifecycle:
 *   create (text/audio) → poll → rename speakers → extract → export → share
 *
 * Design decisions:
 * - Controllers are thin: validate input, call services, format response
 * - All heavy logic lives in services (single responsibility)
 * - Error messages are user-friendly, not raw DB errors
 * - Multer handles file upload parsing at the route level
 */

const meetingService = require('../services/meetingService');
const storageService = require('../services/storageService');
const assemblyService = require('../services/assemblyService');
const openaiService = require('../services/openaiService');
const { buildClassifierPrompt } = require('../prompts/classifier');
const { buildExtractorPrompt } = require('../prompts/extractor');
const { buildExportPrompt, VALID_EXPORT_FORMATS } = require('../prompts/exporter');
const { applySpeakerMap } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

/**
 * POST /api/meetings/text
 * Create a meeting from a pasted text transcript.
 * Body: { transcript: string, title?: string }
 */
const createFromText = async (req, res) => {
  const { transcript, title } = req.body;

  if (!transcript || typeof transcript !== 'string' || transcript.trim().length === 0) {
    throw new AppError('Transcript text is required and cannot be empty', 400);
  }

  if (transcript.trim().length < 50) {
    throw new AppError('Transcript is too short. Please provide a meaningful meeting transcript (at least 50 characters).', 400);
  }

  const meeting = await meetingService.createMeeting({
    title: title || null,
    rawTranscript: transcript.trim(),
  });

  res.status(201).json({
    success: true,
    data: {
      meeting,
      // Text flow skips transcription — frontend should call /extract next
      next_step: 'POST /api/meetings/:id/extract',
    },
  });
};

/**
 * POST /api/meetings/audio
 * Upload an audio file, save to Supabase Storage,
 * submit to AssemblyAI for transcription.
 * Body: multipart/form-data with 'audio' field
 */
const createFromAudio = async (req, res) => {
  if (!req.file) {
    throw new AppError('Audio file is required. Upload as multipart/form-data with field name "audio".', 400);
  }

  const { originalname, buffer, mimetype, size } = req.file;

  // Validate file size (max 200MB)
  if (size > 200 * 1024 * 1024) {
    throw new AppError('Audio file exceeds 200MB limit', 400);
  }

  // Step 1: Create meeting record
  const meeting = await meetingService.createMeeting({
    title: req.body.title || null,
  });

  // Step 2: Upload audio to Supabase Storage
  const { publicUrl } = await storageService.uploadAudioFile(
    buffer,
    originalname,
    mimetype,
    meeting.id
  );

  // Step 3: Create audio upload record
  const audioUpload = await meetingService.createAudioUpload({
    meetingId: meeting.id,
    fileUrl: publicUrl,
    status: 'uploading',
  });

  // Step 4: Submit to AssemblyAI
  const { transcriptId } = await assemblyService.submitTranscription(publicUrl);

  // Step 5: Update records with AssemblyAI transcript ID
  await meetingService.updateMeeting(meeting.id, {
    assembly_transcript_id: transcriptId,
  });

  await meetingService.updateAudioUpload(audioUpload.id, {
    status: 'transcribing',
  });

  res.status(201).json({
    success: true,
    data: {
      meeting_id: meeting.id,
      audio_upload_id: audioUpload.id,
      assembly_transcript_id: transcriptId,
      file_url: publicUrl,
      status: 'transcribing',
      // Frontend should poll this endpoint every 2-3 seconds
      poll_url: `/api/meetings/${meeting.id}/status`,
    },
  });
};

/**
 * GET /api/meetings/:id/status
 * Poll the transcription status.
 * Returns status + transcript data when ready.
 */
const getTranscriptionStatus = async (req, res) => {
  const { id } = req.params;
  const meeting = await meetingService.getMeetingById(id);

  // If transcript already exists (text paste flow), return ready
  if (meeting.raw_transcript && !meeting.assembly_transcript_id) {
    return res.json({
      success: true,
      data: {
        status: 'ready',
        has_transcript: true,
        meeting_type: meeting.meeting_type,
        has_extraction: !!meeting.extracted_data,
      },
    });
  }

  // Audio flow — check AssemblyAI
  if (!meeting.assembly_transcript_id) {
    throw new AppError('No transcription in progress for this meeting', 400);
  }

  const result = await assemblyService.checkTranscriptionStatus(
    meeting.assembly_transcript_id
  );

  if (result.status === 'ready') {
    // Save the transcript to the meeting record
    await meetingService.updateMeeting(id, {
      raw_transcript: result.transcript.text,
    });

    // Update audio upload status and duration
    const audioUploads = await meetingService.getAudioUploadsByMeetingId(id);
    if (audioUploads.length > 0) {
      await meetingService.updateAudioUpload(audioUploads[0].id, {
        status: 'ready',
        duration_seconds: result.transcript.duration_seconds,
      });
    }

    return res.json({
      success: true,
      data: {
        status: 'ready',
        transcript: result.transcript.text,
        speakers: result.transcript.speakers,
        duration_seconds: result.transcript.duration_seconds,
        highlights: result.transcript.highlights,
      },
    });
  }

  if (result.status === 'failed') {
    // Update audio upload status to failed
    const audioUploads = await meetingService.getAudioUploadsByMeetingId(id);
    if (audioUploads.length > 0) {
      await meetingService.updateAudioUpload(audioUploads[0].id, {
        status: 'failed',
      });
    }

    return res.json({
      success: true,
      data: {
        status: 'failed',
        error: result.error,
      },
    });
  }

  // Still processing
  res.json({
    success: true,
    data: {
      status: 'transcribing',
    },
  });
};

/**
 * PATCH /api/meetings/:id/speakers
 * Update the speaker map (user renames speakers before extraction).
 * Body: { speaker_map: { "Speaker A": "Rahul", "Speaker B": "Priya" } }
 */
const updateSpeakers = async (req, res) => {
  const { id } = req.params;
  const { speaker_map } = req.body;

  if (!speaker_map || typeof speaker_map !== 'object' || Array.isArray(speaker_map)) {
    throw new AppError('speaker_map must be a JSON object like { "Speaker A": "Rahul" }', 400);
  }

  // Validate all values are non-empty strings
  for (const [key, value] of Object.entries(speaker_map)) {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new AppError(`Invalid name for "${key}": must be a non-empty string`, 400);
    }
  }

  const meeting = await meetingService.updateMeeting(id, { speaker_map });

  res.json({
    success: true,
    data: {
      meeting_id: id,
      speaker_map: meeting.speaker_map,
      message: 'Speaker names updated. You can now run extraction.',
    },
  });
};

/**
 * POST /api/meetings/:id/extract
 * Trigger the full Gemini extraction pipeline:
 *   Stage 1: Classify meeting type
 *   Stage 2: Extract structured data (branched by type)
 *
 * The transcript is pre-processed with speaker_map before extraction.
 */
const extractMeetingData = async (req, res) => {
  const { id } = req.params;
  const meeting = await meetingService.getMeetingById(id);

  if (!meeting.raw_transcript) {
    throw new AppError('No transcript available. Upload audio or paste a transcript first.', 400);
  }

  // Apply speaker map to transcript before sending to Gemini
  const processedTranscript = applySpeakerMap(
    meeting.raw_transcript,
    meeting.speaker_map
  );

  // ── Stage 1: Classify meeting type ─────────────
  console.log(`\n🔍  [Meeting ${id}] Stage 1: Classifying meeting type...`);
  const classifierPrompt = buildClassifierPrompt(processedTranscript);
  const classification = await openaiService.classifyMeeting(classifierPrompt);
  console.log(`   → Type: ${classification.meeting_type} (confidence: ${classification.confidence})`);

  // ── Stage 2: Extract structured data ───────────
  console.log(`📊  [Meeting ${id}] Stage 2: Extracting data (${classification.meeting_type})...`);
  const extractorPrompt = buildExtractorPrompt(processedTranscript, classification.meeting_type);
  const extractedData = await openaiService.extractMeetingData(extractorPrompt);
  console.log(`   → Extracted: ${Object.keys(extractedData).length} fields`);

  // Save everything to DB
  const updatedMeeting = await meetingService.updateMeeting(id, {
    meeting_type: classification.meeting_type,
    extracted_data: {
      ...extractedData,
      _classification: classification, // Store classification metadata alongside
    },
    // Auto-generate title if not set
    title: meeting.title || extractedData.title || 'Untitled Meeting',
    is_public: true, // Make public after extraction (shareable)
  });

  res.json({
    success: true,
    data: {
      meeting_id: id,
      meeting_type: classification.meeting_type,
      classification,
      extracted_data: extractedData,
      share_url: `/api/meetings/${updatedMeeting.share_token}/share`,
    },
  });
};

/**
 * POST /api/meetings/:id/export
 * Generate an on-demand export in a specific format.
 * Body: { format: "email" | "notion" | "slack" | "agenda", personalization?: object }
 *
 * For email format, personalization can include:
 *   - templateText: company email template text
 *   - companyName: company name
 *   - senderName: name to sign off with
 *   - emailTone: professional | friendly | concise | formal
 *   - additionalNotes: extra context for the AI
 */
const exportMeetingData = async (req, res) => {
  const { id } = req.params;
  const { format, personalization } = req.body;

  if (!format || !VALID_EXPORT_FORMATS.includes(format)) {
    throw new AppError(
      `Invalid export format: "${format}". Valid formats: ${VALID_EXPORT_FORMATS.join(', ')}`,
      400
    );
  }

  const meeting = await meetingService.getMeetingById(id);

  if (!meeting.extracted_data) {
    throw new AppError('Meeting data has not been extracted yet. Run /extract first.', 400);
  }

  console.log(`\n📤  [Meeting ${id}] Generating ${format} export...`);
  if (format === 'email' && personalization) {
    console.log(`   → With personalization: company="${personalization.companyName || ''}", sender="${personalization.senderName || ''}", tone="${personalization.emailTone || 'professional'}"`);
  }

  const exportPrompt = buildExportPrompt(
    format,
    meeting.extracted_data,
    meeting.meeting_type,
    format === 'email' ? personalization : null  // Only pass personalization for email
  );
  const exportData = await openaiService.generateExport(exportPrompt);
  console.log(`   → ${format} export generated`);

  res.json({
    success: true,
    data: {
      format,
      export: exportData,
    },
  });
};

/**
 * GET /api/meetings/:id
 * Get full meeting data including audio uploads.
 */
const getMeeting = async (req, res) => {
  const { id } = req.params;
  const meeting = await meetingService.getMeetingById(id);
  const audioUploads = await meetingService.getAudioUploadsByMeetingId(id);

  res.json({
    success: true,
    data: {
      ...meeting,
      audio_uploads: audioUploads,
    },
  });
};

/**
 * GET /api/meetings/:shareToken/share
 * Public view of a shared meeting (no auth required).
 * Only returns if is_public = true.
 */
const getSharedMeeting = async (req, res) => {
  const { shareToken } = req.params;
  const meeting = await meetingService.getMeetingByShareToken(shareToken);

  // Return a sanitized view — no internal IDs or admin fields
  res.json({
    success: true,
    data: {
      title: meeting.title,
      meeting_type: meeting.meeting_type,
      extracted_data: meeting.extracted_data,
      speaker_map: meeting.speaker_map,
      created_at: meeting.created_at,
      // Intentionally exclude: id, assembly_transcript_id, raw_transcript
    },
  });
};

module.exports = {
  createFromText,
  createFromAudio,
  getTranscriptionStatus,
  updateSpeakers,
  extractMeetingData,
  exportMeetingData,
  getMeeting,
  getSharedMeeting,
};
