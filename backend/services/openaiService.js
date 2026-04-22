/**
 * services/openaiService.js
 * ─────────────────────────────────────────────────
 * Handles all OpenAI API interactions.
 * Single responsibility: send prompts, parse responses.
 *
 * Design decisions:
 * - Uses gpt-4o-mini exclusively for speed and high quality JSON output
 * - Temperature 0.2 for classification (deterministic)
 * - Temperature 0.3 for extraction (low creativity, high accuracy)
 * - Temperature 0.7 for exports (more natural writing)
 * - Includes retry logic with exponential backoff
 * - Uses response_format: { type: "json_object" }
 */

const { OpenAI } = require('openai');
const { OPENAI_API_KEY } = require('../config/env');
const { parseAIJSON } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

const MODEL_NAME = 'gpt-4o-mini';

const CONFIGS = {
  classifier: {
    temperature: 0.2,
    top_p: 0.8,
    max_tokens: 1024,
  },
  extractor: {
    temperature: 0.3,
    top_p: 0.9,
    max_tokens: 16384, // gpt-4o-mini max output tokens
  },
  exporter: {
    temperature: 0.7,
    top_p: 0.95,
    max_tokens: 4096,
  },
};

/**
 * Send a prompt to OpenAI and get structured JSON back.
 * Retries up to maxRetries times with exponential backoff for transient errors.
 * @param {object} config – the config for this stage
 * @param {string} prompt – the full prompt text
 * @param {number} maxRetries – retry attempts for transient failures
 * @returns {object} – parsed JSON response
 */
const callOpenAI = async (config, prompt, maxRetries = 2) => {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const completion = await openai.chat.completions.create({
        model: MODEL_NAME,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        ...config,
      });

      const text = completion.choices[0].message.content;

      if (!text || text.trim().length < 3) {
        throw new Error(`Empty or truncated response from OpenAI (got ${text?.length || 0} chars)`);
      }

      return parseAIJSON(text);
    } catch (err) {
      lastError = err;
      console.warn(`   ⚠️  OpenAI attempt ${attempt + 1}/${maxRetries + 1} failed: ${err.message?.substring(0, 200)}`);

      // 429 = Rate Limit, 500/502/503/504 = Server Errors
      const isRetryable = err.status === 429 || (err.status >= 500 && err.status < 600);
      
      if (!isRetryable) {
        break; // Don't retry on 400 Bad Request, 401 Unauthorized, etc.
      }

      // Wait before retry with exponential backoff
      if (attempt < maxRetries) {
        const delay = 2000 * Math.pow(2, attempt); // 2s, 4s
        console.log(`   ⏳ Retrying in ${delay / 1000}s...`);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }

  throw new AppError(
    `OpenAI API failed after ${maxRetries + 1} attempts: ${lastError.message}`,
    502
  );
};

/**
 * Stage 1: Classify the meeting type.
 */
const classifyMeeting = async (prompt) => {
  return callOpenAI(CONFIGS.classifier, prompt);
};

/**
 * Stage 2: Extract structured data from the transcript.
 */
const extractMeetingData = async (prompt) => {
  return callOpenAI(CONFIGS.extractor, prompt);
};

/**
 * Stage 3: Generate an export in a specific format.
 */
const generateExport = async (prompt) => {
  return callOpenAI(CONFIGS.exporter, prompt);
};

module.exports = {
  classifyMeeting,
  extractMeetingData,
  generateExport,
};
