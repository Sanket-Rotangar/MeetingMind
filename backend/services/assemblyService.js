/**
 * services/assemblyService.js
 * ─────────────────────────────────────────────────
 * Handles all AssemblyAI transcription operations.
 * Single responsibility: submit audio, poll status, retrieve transcript.
 *
 * Design decisions:
 * - We use the AssemblyAI SDK (v4) rather than raw HTTP calls
 * - We request speaker_labels (diarization) and auto_highlights
 * - Polling is done client-side (frontend polls our /status endpoint)
 *   NOT server-side. We just provide the status check.
 * - We format the diarized transcript as "Speaker A: text" lines
 */

const { AssemblyAI } = require('assemblyai');
const { ASSEMBLYAI_API_KEY } = require('../config/env');
const { AppError } = require('../middleware/errorHandler');

// Initialize the AssemblyAI client
const client = new AssemblyAI({
  apiKey: ASSEMBLYAI_API_KEY,
});

/**
 * Submit an audio URL to AssemblyAI for transcription.
 * @param {string} audioUrl – publicly accessible audio URL
 * @returns {{ transcriptId: string }} – the AssemblyAI transcript ID for polling
 */
const submitTranscription = async (audioUrl) => {
  try {
    const transcript = await client.transcripts.submit({
      audio_url: audioUrl,
      speech_models: ['universal'],  // Required by latest API — best general-purpose model
      speaker_labels: true,       // Enable speaker diarization
    });

    return {
      transcriptId: transcript.id,
    };
  } catch (err) {
    throw new AppError(`AssemblyAI submission failed: ${err.message}`, 502);
  }
};

/**
 * Check the status of a transcription job.
 * @param {string} transcriptId – the AssemblyAI transcript ID
 * @returns {{ status: string, transcript?: object }}
 */
const checkTranscriptionStatus = async (transcriptId) => {
  try {
    const transcript = await client.transcripts.get(transcriptId);

    // Map AssemblyAI status to our simpler status enum
    if (transcript.status === 'error') {
      return {
        status: 'failed',
        error: transcript.error || 'Transcription failed for unknown reason',
      };
    }

    if (transcript.status !== 'completed') {
      return {
        status: 'transcribing', // queued or processing → we just show "transcribing"
      };
    }

    // Completed — format the speaker-diarized transcript
    const formattedTranscript = formatDiarizedTranscript(transcript);

    return {
      status: 'ready',
      transcript: {
        text: formattedTranscript,
        speakers: extractSpeakers(transcript),
        duration_seconds: Math.round((transcript.audio_duration || 0)),
      },
    };
  } catch (err) {
    throw new AppError(`AssemblyAI status check failed: ${err.message}`, 502);
  }
};

/**
 * Format a speaker-diarized transcript into readable text.
 * Groups consecutive utterances by the same speaker.
 *
 * Output format:
 *   Speaker A: Hello everyone, let's get started.
 *   Speaker B: Sure, I have my updates ready.
 */
const formatDiarizedTranscript = (transcript) => {
  const utterances = transcript.utterances;

  if (!utterances || utterances.length === 0) {
    // Fallback: if no diarization data, return plain text
    return transcript.text || '';
  }

  return utterances
    .map((u) => `Speaker ${u.speaker}: ${u.text}`)
    .join('\n\n');
};

/**
 * Extract unique speaker labels from the transcript.
 * Returns a list like ['Speaker A', 'Speaker B', 'Speaker C'].
 */
const extractSpeakers = (transcript) => {
  const utterances = transcript.utterances;
  if (!utterances) return [];

  const speakers = [...new Set(utterances.map((u) => u.speaker))];
  return speakers.map((s) => `Speaker ${s}`);
};

module.exports = {
  submitTranscription,
  checkTranscriptionStatus,
};
