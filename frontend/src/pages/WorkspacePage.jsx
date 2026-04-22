import { FileAudio, FileText, Sparkles, Upload, Loader2, CheckCircle2, AlertCircle, Users, ArrowRight, Brain, Zap } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMeeting } from '../componts/MeetingDataContext'

const WorkspacePage = () => {
  const navigate = useNavigate()
  const {
    meetingId, status, transcript, speakers, error,
    createFromText, createFromAudio, pollStatus, updateSpeakers, runExtraction,
  } = useMeeting()

  const [mode, setMode] = useState('text')
  const [draft, setDraft] = useState('')
  const [title, setTitle] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [speakerMap, setSpeakerMap] = useState({})
  const [localError, setLocalError] = useState('')
  const pollRef = useRef(null)

  useEffect(() => {
    if (status === 'transcribing' && meetingId) {
      pollRef.current = setInterval(async () => {
        try {
          const data = await pollStatus(meetingId)
          if (data.status === 'ready' || data.status === 'failed') clearInterval(pollRef.current)
        } catch { clearInterval(pollRef.current) }
      }, 3000)
    }
    return () => clearInterval(pollRef.current)
  }, [status, meetingId, pollStatus])

  useEffect(() => {
    if (speakers.length > 0) {
      const map = {}
      speakers.forEach((s) => { map[s] = '' })
      setSpeakerMap(map)
    }
  }, [speakers])

  const handleSubmitText = useCallback(async () => {
    if (draft.trim().length < 50) { setLocalError('Transcript must be at least 50 characters.'); return }
    setLocalError('')
    try { await createFromText(draft.trim(), title.trim() || undefined) } catch { /* ctx */ }
  }, [draft, title, createFromText])

  const handleSubmitAudio = useCallback(async () => {
    if (!selectedFile) { setLocalError('Please select an audio file first.'); return }
    setLocalError('')
    try { await createFromAudio(selectedFile, title.trim() || undefined) } catch { /* ctx */ }
  }, [selectedFile, title, createFromAudio])

  const handleSaveSpeakers = useCallback(async () => {
    const filtered = {}
    Object.entries(speakerMap).forEach(([key, val]) => { if (val.trim()) filtered[key] = val.trim() })
    if (Object.keys(filtered).length === 0) return
    try { await updateSpeakers(meetingId, filtered) } catch { /* ctx */ }
  }, [meetingId, speakerMap, updateSpeakers])

  const handleExtract = useCallback(async () => {
    try { await runExtraction(meetingId); navigate('/summary') } catch { /* ctx */ }
  }, [meetingId, runExtraction, navigate])

  const displayError = localError || error

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Header */}
      <section className="bento px-6 py-6 animate-in relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[200px] h-[200px] rounded-full blur-[80px] opacity-10 pointer-events-none" style={{ background: 'var(--color-accent)' }} />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-1">
            <div className="inline-flex rounded-xl p-2" style={{ background: 'var(--color-accent-soft)' }}>
              <Brain size={20} style={{ color: 'var(--color-accent)' }} />
            </div>
            <p className="section-label">Workspace</p>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2" style={{ color: 'var(--text-primary)' }}>
            Create a new meeting
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Upload audio or paste a transcript. AI will transcribe, classify, and extract insights.
          </p>
        </div>
      </section>

      {/* Error */}
      {displayError && (
        <div className="card-static px-5 py-3 flex items-start gap-3 animate-in" style={{ borderColor: 'var(--color-error)', borderLeftWidth: '3px' }}>
          <AlertCircle size={18} style={{ color: 'var(--color-error)', flexShrink: 0, marginTop: 2 }} />
          <p className="text-sm font-medium" style={{ color: 'var(--color-error)' }}>{displayError}</p>
        </div>
      )}

      {/* ── Step 1: Input ─── */}
      {!meetingId && (
        <section className="bento px-6 py-6 space-y-5 animate-in delay-1">
          {/* Title */}
          <div>
            <label htmlFor="meeting-title" className="block text-xs font-bold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
              Meeting title <span style={{ fontWeight: 400 }}>(optional)</span>
            </label>
            <input
              id="meeting-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sprint Planning – April 22"
              className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--color-accent)]/30"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            />
          </div>

          {/* Mode toggle */}
          <div className="flex gap-1.5 p-1.5 rounded-xl w-fit" style={{ background: 'var(--bg-secondary)' }}>
            {[
              { key: 'text', icon: FileText, label: 'Paste Text' },
              { key: 'audio', icon: FileAudio, label: 'Upload Audio' },
            ].map((m) => (
              <button key={m.key} type="button" onClick={() => setMode(m.key)}
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition-all"
                style={{
                  background: mode === m.key ? 'var(--color-accent)' : 'transparent',
                  color: mode === m.key ? '#fff' : 'var(--text-secondary)',
                  boxShadow: mode === m.key ? '0 2px 10px var(--color-accent-glow)' : 'none',
                }}
              >
                <m.icon size={16} /> {m.label}
              </button>
            ))}
          </div>

          {/* Text input */}
          {mode === 'text' && (
            <div className="space-y-3">
              <label htmlFor="transcript-input" className="block text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                Paste meeting transcript
              </label>
              <textarea
                id="transcript-input" value={draft} onChange={(e) => setDraft(e.target.value)}
                className="h-52 w-full rounded-xl px-4 py-3.5 text-sm leading-relaxed outline-none transition-all resize-none focus:ring-2 focus:ring-[var(--color-accent)]/30"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                placeholder="Speaker A: Let's discuss the Q2 roadmap...&#10;Speaker B: I think we should prioritize the API redesign..."
              />
              <button type="button" onClick={handleSubmitText} disabled={status === 'uploading'} className="btn-accent">
                {status === 'uploading' ? <><span className="spinner" /> Processing...</> : <><Sparkles size={16} /> Create Meeting</>}
              </button>
            </div>
          )}

          {/* Audio input */}
          {mode === 'audio' && (
            <div className="space-y-3">
              <label
                className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center cursor-pointer transition-all hover:border-[var(--color-accent)] group"
                style={{ borderColor: selectedFile ? 'var(--color-accent)' : 'var(--border)', background: 'var(--bg-secondary)' }}
              >
                <input type="file" accept="audio/*" className="hidden" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
                {selectedFile ? (
                  <>
                    <CheckCircle2 size={32} style={{ color: 'var(--color-success)' }} />
                    <p className="mt-3 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{selectedFile.name}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{(selectedFile.size / 1024 / 1024).toFixed(1)} MB · Click to change</p>
                  </>
                ) : (
                  <>
                    <Upload size={32} style={{ color: 'var(--text-muted)' }} className="group-hover:scale-110 transition-transform" />
                    <p className="mt-3 text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>Click to upload or drag & drop</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>MP3, WAV, OGG, WebM, M4A, FLAC · Max 50MB</p>
                  </>
                )}
              </label>
              <button type="button" onClick={handleSubmitAudio} disabled={status === 'uploading' || !selectedFile} className="btn-accent">
                {status === 'uploading' ? <><span className="spinner" /> Uploading...</> : <><Sparkles size={16} /> Upload & Transcribe</>}
              </button>
            </div>
          )}
        </section>
      )}

      {/* ── Step 2: Transcribing ─── */}
      {status === 'transcribing' && (
        <section className="bento px-6 py-12 text-center space-y-4 animate-in">
          <div className="relative inline-flex">
            <Loader2 size={40} className="animate-spin" style={{ color: 'var(--color-accent)' }} />
            <div className="absolute inset-0 rounded-full animate-ping" style={{ border: '2px solid var(--color-accent)', opacity: 0.2 }} />
          </div>
          <h2 className="text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Transcribing your audio...</h2>
          <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
            AssemblyAI is processing your recording with speaker diarization. This usually takes 10–30 seconds.
          </p>
          <div className="mx-auto w-64 h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
            <div className="h-full rounded-full animate-pulse" style={{ background: 'var(--color-accent)', width: '60%', transition: 'width 0.5s ease' }} />
          </div>
        </section>
      )}

      {/* ── Step 3: Ready ─── */}
      {(status === 'ready') && meetingId && (
        <>
          <section className="bento px-6 py-6 space-y-4 animate-in">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <CheckCircle2 size={20} style={{ color: 'var(--color-success)' }} />
                Transcript Ready
              </h2>
              <span className="pill">{transcript.length.toLocaleString()} chars</span>
            </div>
            <pre className="max-h-56 overflow-auto rounded-xl p-4 text-sm leading-relaxed whitespace-pre-wrap"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', fontFamily: "'Inter', sans-serif", border: '1px solid var(--border)' }}>
              {transcript}
            </pre>
          </section>

          {speakers.length > 0 && (
            <section className="bento px-6 py-6 space-y-4 animate-in delay-1">
              <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Users size={18} style={{ color: 'var(--color-accent)' }} />
                Rename Speakers <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>(optional)</span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {speakers.map((speaker) => (
                  <div key={speaker} className="flex items-center gap-2">
                    <span className="rounded-lg px-3 py-2 text-xs font-bold" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', minWidth: '90px' }}>{speaker}</span>
                    <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                    <input type="text" value={speakerMap[speaker] || ''} onChange={(e) => setSpeakerMap((prev) => ({ ...prev, [speaker]: e.target.value }))}
                      placeholder="Real name" className="flex-1 rounded-lg px-3 py-2 text-sm outline-none"
                      style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }} />
                  </div>
                ))}
              </div>
              <button type="button" onClick={handleSaveSpeakers} className="btn-ghost btn-sm">Save Names</button>
            </section>
          )}

          <section className="bento bento-accent px-6 py-8 text-center animate-in delay-2">
            <Zap size={28} className="mx-auto mb-3 opacity-80" />
            <h2 className="text-xl font-extrabold mb-2">Ready to extract insights</h2>
            <p className="text-sm mb-5 opacity-85 max-w-md mx-auto">
              AI will classify your meeting type and extract action items, decisions, and summaries.
            </p>
            <button type="button" onClick={handleExtract} className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold transition-all hover:-translate-y-1 hover:shadow-lg" style={{ color: 'var(--color-accent)' }}>
              <Sparkles size={16} /> Run AI Extraction <ArrowRight size={16} />
            </button>
          </section>
        </>
      )}

      {/* ── Extracting ─── */}
      {status === 'extracting' && (
        <section className="bento px-6 py-12 text-center space-y-4 animate-in">
          <div className="relative inline-flex">
            <Brain size={40} className="animate-pulse" style={{ color: 'var(--color-accent)' }} />
          </div>
          <h2 className="text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Extracting insights with AI...</h2>
          <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Classifying meeting type → Extracting structured data → Building intelligence. This takes 5–15 seconds.
          </p>
        </section>
      )}
    </div>
  )
}

export default WorkspacePage
