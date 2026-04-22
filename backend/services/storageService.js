/**
 * services/storageService.js
 * ─────────────────────────────────────────────────
 * Handles all Supabase Storage operations.
 * Single responsibility: file upload/download/URL generation.
 *
 * Design decision: We store audio files in Supabase Storage
 * rather than the filesystem because:
 * 1. Files persist across deploys (important for hackathon)
 * 2. We get CDN URLs for free
 * 3. AssemblyAI can fetch directly from the URL
 */

const supabase = require('../config/supabase');
const { SUPABASE_STORAGE_BUCKET } = require('../config/env');
const { AppError } = require('../middleware/errorHandler');

/**
 * Ensure the storage bucket exists; create if needed.
 * Called once at startup.
 */
const ensureBucketExists = async () => {
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === SUPABASE_STORAGE_BUCKET);

  if (!exists) {
    const { error } = await supabase.storage.createBucket(SUPABASE_STORAGE_BUCKET, {
      public: true, // Audio files need to be publicly accessible for AssemblyAI
      fileSizeLimit: 200 * 1024 * 1024, // 200MB max, AssemblyAI supports up to 5GB but we cap it
      allowedMimeTypes: [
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
      ],
    });

    if (error) {
      console.error('Failed to create storage bucket:', error);
      throw new AppError(`Storage bucket creation failed: ${error.message}`, 500);
    }

    console.log(`✅  Created storage bucket: ${SUPABASE_STORAGE_BUCKET}`);
  }
};

/**
 * Upload an audio file to Supabase Storage.
 * @param {Buffer} fileBuffer – the file contents
 * @param {string} fileName – original filename
 * @param {string} mimeType – MIME type of the file
 * @param {string} meetingId – meeting UUID (used as folder prefix)
 * @returns {{ path: string, publicUrl: string }}
 */
const uploadAudioFile = async (fileBuffer, fileName, mimeType, meetingId) => {
  // Store with a clean path: meeting-audio/<meetingId>/<filename>
  const storagePath = `${meetingId}/${Date.now()}_${fileName}`;

  const { data, error } = await supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .upload(storagePath, fileBuffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new AppError(`Audio upload failed: ${error.message}`, 500);
  }

  // Get the public URL for AssemblyAI to fetch
  const { data: urlData } = supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .getPublicUrl(data.path);

  return {
    path: data.path,
    publicUrl: urlData.publicUrl,
  };
};

/**
 * Delete an audio file from storage.
 * @param {string} storagePath – the file path in the bucket
 */
const deleteAudioFile = async (storagePath) => {
  const { error } = await supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .remove([storagePath]);

  if (error) {
    console.warn(`Failed to delete audio file ${storagePath}:`, error.message);
  }
};

module.exports = {
  ensureBucketExists,
  uploadAudioFile,
  deleteAudioFile,
};
