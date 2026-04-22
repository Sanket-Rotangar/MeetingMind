/**
 * config/supabase.js
 * ─────────────────────────────────────────────────
 * Single Supabase client instance (service-role key).
 * Using service-role because this is a server-side app
 * and we need full DB + Storage access without RLS.
 */

const { createClient } = require('@supabase/supabase-js');
const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = require('./env');

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    // No browser auth — server-side only
    autoRefreshToken: false,
    persistSession: false,
  },
});

module.exports = supabase;
