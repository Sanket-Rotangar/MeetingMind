/**
 * api.js — Centralized API client for the Meeting Mind backend.
 * All fetch calls go through here. No backend changes needed.
 */

const API_BASE = 'http://localhost:3001/api'

const request = async (path, options = {}) => {
  const url = `${API_BASE}${path}`
  const config = {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  }

  // Remove Content-Type for FormData (multipart uploads)
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type']
  }

  const res = await fetch(url, config)
  const data = await res.json()

  if (!data.success) {
    throw new Error(data.error || 'API request failed')
  }

  return data.data
}

// ── Meeting API ────────────────────────────────
export const api = {
  // Health check
  health: () => request('/health'),

  // Create meeting from text
  createFromText: (transcript, title = '') =>
    request('/meetings/text', {
      method: 'POST',
      body: JSON.stringify({ transcript, title }),
    }),

  // Create meeting from audio upload
  createFromAudio: (file, title = '') => {
    const formData = new FormData()
    formData.append('audio', file)
    if (title) formData.append('title', title)
    return request('/meetings/audio', {
      method: 'POST',
      body: formData,
    })
  },

  // Poll transcription status
  getStatus: (meetingId) => request(`/meetings/${meetingId}/status`),

  // Update speaker names
  updateSpeakers: (meetingId, speakerMap) =>
    request(`/meetings/${meetingId}/speakers`, {
      method: 'PATCH',
      body: JSON.stringify({ speaker_map: speakerMap }),
    }),

  // Run AI extraction pipeline
  extract: (meetingId) =>
    request(`/meetings/${meetingId}/extract`, { method: 'POST' }),

  // Generate export (with optional personalization context for email)
  exportAs: (meetingId, format, context = null) =>
    request(`/meetings/${meetingId}/export`, {
      method: 'POST',
      body: JSON.stringify({ format, ...(context ? { personalization: context } : {}) }),
    }),

  // Get full meeting data
  getMeeting: (meetingId) => request(`/meetings/${meetingId}`),

  // Get shared meeting (public)
  getSharedMeeting: (shareToken) =>
    request(`/meetings/share/${shareToken}`),
}
