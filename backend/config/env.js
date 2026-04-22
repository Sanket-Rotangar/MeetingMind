/**
 * config/env.js
 * ─────────────────────────────────────────────────
 * Centralized environment variable validation.
 * Fails fast on missing required keys so we never
 * get a cryptic runtime error 10 minutes in.
 */

const dotenv = require('dotenv');
dotenv.config();

const required = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_KEY',
  'ASSEMBLYAI_API_KEY',
  'OPENAI_API_KEY',
];

const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`\n❌  Missing required environment variables:\n   ${missing.join('\n   ')}`);
  console.error('\n   Copy .env.example → .env and fill in your keys.\n');
  process.exit(1);
}

module.exports = {
  PORT: parseInt(process.env.PORT, 10) || 3001,
  NODE_ENV: process.env.NODE_ENV || 'development',
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_KEY,
  SUPABASE_STORAGE_BUCKET: process.env.SUPABASE_STORAGE_BUCKET || 'meeting-audio',
  ASSEMBLYAI_API_KEY: process.env.ASSEMBLYAI_API_KEY,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
};
