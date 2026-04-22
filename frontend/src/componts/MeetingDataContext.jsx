/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useReducer } from 'react'
import { api } from '../api'

const MeetingContext = createContext(null)

const initialState = {
  meetingId: null,
  meeting: null,
  status: 'idle',          // idle | uploading | transcribing | ready | extracting | extracted | failed
  transcript: '',
  speakers: [],
  speakerMap: {},
  meetingType: null,
  extractedData: null,
  classification: null,
  shareToken: null,
  error: null,
  exports: {},             // { email: {...}, slack: {...}, notion: {...}, agenda: {...} }
  exportLoading: {},       // { email: false, slack: true, ... }
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, status: action.payload, error: null }
    case 'SET_ERROR':
      return { ...state, status: 'failed', error: action.payload }
    case 'MEETING_CREATED':
      return {
        ...state,
        meetingId: action.payload.meetingId,
        status: action.payload.status || 'ready',
        transcript: action.payload.transcript || '',
        speakers: action.payload.speakers || [],
        shareToken: action.payload.shareToken || null,
      }
    case 'STATUS_UPDATE':
      return {
        ...state,
        status: action.payload.status,
        transcript: action.payload.transcript || state.transcript,
        speakers: action.payload.speakers || state.speakers,
      }
    case 'SPEAKERS_UPDATED':
      return { ...state, speakerMap: action.payload }
    case 'EXTRACTION_COMPLETE':
      return {
        ...state,
        status: 'extracted',
        meetingType: action.payload.meeting_type,
        extractedData: action.payload.extracted_data,
        classification: action.payload.classification,
        shareToken: action.payload.shareToken || state.shareToken,
      }
    case 'MEETING_LOADED':
      return {
        ...state,
        meetingId: action.payload.id,
        meeting: action.payload,
        transcript: action.payload.raw_transcript || '',
        speakerMap: action.payload.speaker_map || {},
        meetingType: action.payload.meeting_type,
        extractedData: action.payload.extracted_data,
        shareToken: action.payload.share_token,
        status: action.payload.extracted_data ? 'extracted' : 'ready',
      }
    case 'EXPORT_LOADING':
      return {
        ...state,
        exportLoading: { ...state.exportLoading, [action.payload]: true },
      }
    case 'EXPORT_DONE':
      return {
        ...state,
        exports: { ...state.exports, [action.payload.format]: action.payload.data },
        exportLoading: { ...state.exportLoading, [action.payload.format]: false },
      }
    case 'RESET':
      return { ...initialState }
    default:
      return state
  }
}

export const MeetingProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState)

  // ── Create meeting from text ─────────
  const createFromText = useCallback(async (transcript, title) => {
    dispatch({ type: 'SET_LOADING', payload: 'uploading' })
    try {
      const data = await api.createFromText(transcript, title)
      dispatch({
        type: 'MEETING_CREATED',
        payload: {
          meetingId: data.meeting.id,
          status: 'ready',
          transcript,
          shareToken: data.meeting.share_token,
        },
      })
      return data.meeting.id
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
      throw err
    }
  }, [])

  // ── Create meeting from audio ────────
  const createFromAudio = useCallback(async (file, title) => {
    dispatch({ type: 'SET_LOADING', payload: 'uploading' })
    try {
      const data = await api.createFromAudio(file, title)
      dispatch({
        type: 'MEETING_CREATED',
        payload: {
          meetingId: data.meeting_id,
          status: 'transcribing',
        },
      })
      return data.meeting_id
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
      throw err
    }
  }, [])

  // ── Poll transcription status ────────
  const pollStatus = useCallback(async (meetingId) => {
    try {
      const data = await api.getStatus(meetingId)
      dispatch({
        type: 'STATUS_UPDATE',
        payload: {
          status: data.status === 'ready' ? 'ready' : data.status,
          transcript: data.transcript || '',
          speakers: data.speakers || [],
        },
      })
      return data
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
      throw err
    }
  }, [])

  // ── Update speakers ──────────────────
  const updateSpeakers = useCallback(async (meetingId, speakerMap) => {
    try {
      await api.updateSpeakers(meetingId, speakerMap)
      dispatch({ type: 'SPEAKERS_UPDATED', payload: speakerMap })
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
      throw err
    }
  }, [])

  // ── Run extraction ───────────────────
  const runExtraction = useCallback(async (meetingId) => {
    dispatch({ type: 'SET_LOADING', payload: 'extracting' })
    try {
      const data = await api.extract(meetingId)
      dispatch({
        type: 'EXTRACTION_COMPLETE',
        payload: {
          meeting_type: data.meeting_type,
          extracted_data: data.extracted_data,
          classification: data.classification,
          shareToken: data.share_url?.split('/share/')[1],
        },
      })
      return data
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
      throw err
    }
  }, [])

  // ── Generate export ──────────────────
  const generateExport = useCallback(async (meetingId, format, context = null, forceRegenerate = false) => {
    if (forceRegenerate) {
      // Clear existing export so it regenerates
      dispatch({ type: 'EXPORT_DONE', payload: { format, data: null } })
    }
    dispatch({ type: 'EXPORT_LOADING', payload: format })
    try {
      const data = await api.exportAs(meetingId, format, context)
      dispatch({
        type: 'EXPORT_DONE',
        payload: { format, data: data.export },
      })
      return data.export
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
      dispatch({ type: 'EXPORT_DONE', payload: { format, data: null } })
      throw err
    }
  }, [])

  // ── Load existing meeting ────────────
  const loadMeeting = useCallback(async (meetingId) => {
    try {
      const data = await api.getMeeting(meetingId)
      dispatch({ type: 'MEETING_LOADED', payload: data })
      return data
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
      throw err
    }
  }, [])

  // ── Reset ────────────────────────────
  const reset = useCallback(() => dispatch({ type: 'RESET' }), [])

  const value = useMemo(
    () => ({
      ...state,
      createFromText,
      createFromAudio,
      pollStatus,
      updateSpeakers,
      runExtraction,
      generateExport,
      loadMeeting,
      reset,
    }),
    [state, createFromText, createFromAudio, pollStatus, updateSpeakers, runExtraction, generateExport, loadMeeting, reset],
  )

  return <MeetingContext.Provider value={value}>{children}</MeetingContext.Provider>
}

export const useMeeting = () => {
  const ctx = useContext(MeetingContext)
  if (!ctx) throw new Error('useMeeting must be used inside MeetingProvider')
  return ctx
}
