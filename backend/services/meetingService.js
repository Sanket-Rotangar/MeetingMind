/**
 * services/meetingService.js
 * ─────────────────────────────────────────────────
 * Database operations for the meetings and audio_uploads tables.
 * Single responsibility: CRUD against Supabase Postgres.
 *
 * Design decisions:
 * - All IDs are UUID v4, generated server-side
 * - share_token is generated at creation time (lazy generation
 *   adds complexity for no real benefit)
 * - speaker_map defaults to empty JSON object
 * - extracted_data is nullable — only set after Gemini pipeline runs
 */

const supabase = require('../config/supabase');
const { generateId } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

// ── Meetings table operations ──────────────────

/**
 * Create a new meeting record.
 * @param {object} params
 * @param {string} [params.title] – optional title
 * @param {string} [params.rawTranscript] – optional pasted transcript
 * @returns {object} – the created meeting row
 */
const createMeeting = async ({ title = null, rawTranscript = null } = {}) => {
  const id = generateId();
  const shareToken = generateId(); // Pre-generate share token

  const { data, error } = await supabase
    .from('meetings')
    .insert({
      id,
      title,
      raw_transcript: rawTranscript,
      speaker_map: {},
      meeting_type: null,
      extracted_data: null,
      share_token: shareToken,
      is_public: false,
    })
    .select()
    .single();

  if (error) {
    throw new AppError(`Failed to create meeting: ${error.message}`, 500);
  }

  return data;
};

/**
 * Get a meeting by ID.
 * @param {string} meetingId
 * @returns {object} – meeting row
 */
const getMeetingById = async (meetingId) => {
  const { data, error } = await supabase
    .from('meetings')
    .select('*')
    .eq('id', meetingId)
    .single();

  if (error || !data) {
    throw new AppError(`Meeting not found: ${meetingId}`, 404);
  }

  return data;
};

/**
 * Get a meeting by its share token (public access).
 * Only returns if is_public = true.
 * @param {string} shareToken
 * @returns {object} – meeting row (sanitized)
 */
const getMeetingByShareToken = async (shareToken) => {
  const { data, error } = await supabase
    .from('meetings')
    .select('*')
    .eq('share_token', shareToken)
    .eq('is_public', true)
    .single();

  if (error || !data) {
    throw new AppError('Shared meeting not found or is not public', 404);
  }

  return data;
};

/**
 * Update a meeting's fields.
 * @param {string} meetingId
 * @param {object} updates – key/value pairs to update
 * @returns {object} – updated meeting row
 */
const updateMeeting = async (meetingId, updates) => {
  const { data, error } = await supabase
    .from('meetings')
    .update(updates)
    .eq('id', meetingId)
    .select()
    .single();

  if (error) {
    throw new AppError(`Failed to update meeting: ${error.message}`, 500);
  }

  return data;
};

// ── Audio uploads table operations ─────────────

/**
 * Create an audio upload record.
 * @param {object} params
 * @param {string} params.meetingId
 * @param {string} params.fileUrl – Supabase Storage public URL
 * @param {string} [params.status] – initial status
 * @returns {object} – the created audio_uploads row
 */
const createAudioUpload = async ({ meetingId, fileUrl, status = 'uploading' }) => {
  const id = generateId();

  const { data, error } = await supabase
    .from('audio_uploads')
    .insert({
      id,
      meeting_id: meetingId,
      file_url: fileUrl,
      duration_seconds: null,
      status,
    })
    .select()
    .single();

  if (error) {
    throw new AppError(`Failed to create audio upload record: ${error.message}`, 500);
  }

  return data;
};

/**
 * Update an audio upload's status and optional fields.
 * @param {string} audioUploadId
 * @param {object} updates
 * @returns {object} – updated row
 */
const updateAudioUpload = async (audioUploadId, updates) => {
  const { data, error } = await supabase
    .from('audio_uploads')
    .update(updates)
    .eq('id', audioUploadId)
    .select()
    .single();

  if (error) {
    throw new AppError(`Failed to update audio upload: ${error.message}`, 500);
  }

  return data;
};

/**
 * Get audio uploads for a meeting.
 * @param {string} meetingId
 * @returns {Array} – audio upload rows
 */
const getAudioUploadsByMeetingId = async (meetingId) => {
  const { data, error } = await supabase
    .from('audio_uploads')
    .select('*')
    .eq('meeting_id', meetingId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new AppError(`Failed to fetch audio uploads: ${error.message}`, 500);
  }

  return data || [];
};

module.exports = {
  createMeeting,
  getMeetingById,
  getMeetingByShareToken,
  updateMeeting,
  createAudioUpload,
  updateAudioUpload,
  getAudioUploadsByMeetingId,
};
