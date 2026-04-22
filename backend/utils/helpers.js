/**
 * utils/helpers.js
 * ─────────────────────────────────────────────────
 * Shared utility functions used across services.
 */

const { v4: uuidv4 } = require('uuid');

/**
 * Generate a UUID v4 string.
 * Used for meeting IDs, share tokens, etc.
 */
const generateId = () => uuidv4();

/**
 * Sleep helper for polling loops.
 * @param {number} ms – milliseconds to wait
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Safely parse JSON that might be wrapped in markdown code fences.
 * AI models sometimes return ```json ... ``` even when told not to.
 */
const parseAIJSON = (raw) => {
  let cleaned = raw.trim();

  // Strip markdown code fences if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
  }

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`Failed to parse AI response as JSON: ${err.message}\n\nRaw response:\n${raw.substring(0, 500)}`);
  }
};

/**
 * Apply speaker map to a raw transcript string.
 * Replaces all "Speaker A" → "Rahul" etc. in the transcript text.
 */
const applySpeakerMap = (transcript, speakerMap) => {
  if (!speakerMap || Object.keys(speakerMap).length === 0) return transcript;

  let result = transcript;
  for (const [label, realName] of Object.entries(speakerMap)) {
    // Global case-insensitive replace
    const regex = new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(regex, realName);
  }
  return result;
};

module.exports = {
  generateId,
  sleep,
  parseAIJSON,
  applySpeakerMap,
};
