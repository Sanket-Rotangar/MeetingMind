import { Mail, NotebookText, MessageSquare, CalendarClock, Copy, Loader2, Zap, ChevronDown, Upload, X, Building2, FileUp } from 'lucide-react'
import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useMeeting } from '../componts/MeetingDataContext'
import MagicBentoCard from '../componts/MagicBentoCard'

const formats = [
  { key: 'email', label: 'Email Draft', icon: Mail, desc: 'Professional follow-up email with context, decisions, and action items.', color: '#6366f1' },
  { key: 'slack', label: 'Slack', icon: MessageSquare, desc: 'Concise message with emojis — ready for any #channel.', color: '#8b5cf6' },
  { key: 'notion', label: 'Notion', icon: NotebookText, desc: 'Markdown with metadata block and tables — paste into workspace.', color: '#d946ef' },
  { key: 'agenda', label: 'Follow-up Agenda', icon: CalendarClock, desc: 'Structured agenda for the next follow-up meeting.', color: '#22c55e' },
]

const ExportsPage = () => {
  const { meetingId, extractedData, exports, exportLoading, generateExport } = useMeeting()
  const [activeFormat, setActiveFormat] = useState('email')
  const [copied, setCopied] = useState(false)

  // ── Email personalization state ──
  const [showPersonalization, setShowPersonalization] = useState(false)
  const [templateFile, setTemplateFile] = useState(null)
  const [templateText, setTemplateText] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [senderName, setSenderName] = useState('')
  const [emailTone, setEmailTone] = useState('professional')
  const [additionalNotes, setAdditionalNotes] = useState('')
  const fileInputRef = useRef(null)

  if (!extractedData || !meetingId) {
    return (
      <div className="mx-auto max-w-4xl animate-in">
        <section className="bento px-6 py-14 text-center">
          <Zap size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <h1 className="text-2xl font-extrabold mb-2" style={{ color: 'var(--text-primary)' }}>No data to export</h1>
          <p className="text-sm mb-6 max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Create a meeting and run extraction first, then come here to generate exports.
          </p>
          <Link to="/workspace" className="btn-accent cursor-target">Go to Workspace</Link>
        </section>
      </div>
    )
  }

  const handleTemplateFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setTemplateFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setTemplateText(ev.target.result || '')
    reader.readAsText(file)
  }

  const removeTemplate = () => {
    setTemplateFile(null)
    setTemplateText('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleGenerate = async (format) => {
    setActiveFormat(format)
    if (!exports[format]) {
      // For email format, pass personalization context
      if (format === 'email' && (templateText || companyName || senderName || additionalNotes)) {
        const context = { templateText, companyName, senderName, emailTone, additionalNotes }
        await generateExport(meetingId, format, context)
      } else {
        await generateExport(meetingId, format)
      }
    }
  }

  const regenerateEmail = async () => {
    const context = { templateText, companyName, senderName, emailTone, additionalNotes }
    // Force regenerate by passing forceRegenerate flag
    await generateExport(meetingId, 'email', context, true)
  }

  const activeContent = exports[activeFormat]
  const isLoading = exportLoading[activeFormat]

  const copyContent = async () => {
    if (!activeContent) return
    const text = typeof activeContent === 'string'
      ? activeContent
      : activeContent.message || activeContent.body || activeContent.content || JSON.stringify(activeContent, null, 2)
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const renderExportContent = (content) => {
    if (!content) return null
    if (typeof content === 'string') return content
    if (content.message) return content.message
    if (content.body) return content.body
    if (content.content) return content.content
    return JSON.stringify(content, null, 2)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Header */}
      <section className="bento px-6 py-6 animate-in relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[200px] h-[200px] rounded-full blur-[80px] opacity-10 pointer-events-none" style={{ background: 'var(--color-violet)' }} />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-1">
            <div className="inline-flex rounded-xl p-2" style={{ background: 'var(--color-accent-soft)' }}>
              <Zap size={20} style={{ color: 'var(--color-accent)' }} />
            </div>
            <p className="section-label">Export Center</p>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2" style={{ color: 'var(--text-primary)' }}>
            Publish your meeting output
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Click a format to generate. Each export is AI-generated on demand.
          </p>
        </div>
      </section>

      {/* Format cards */}
      <div className="grid gap-3 sm:grid-cols-2 animate-in delay-1">
        {formats.map((f) => {
          const Icon = f.icon
          const isActive = f.key === activeFormat
          const hasExport = !!exports[f.key]
          const loading = exportLoading[f.key]

          return (
            <MagicBentoCard
              key={f.key}
              className="px-5 py-5 text-left group"
              style={{
                cursor: 'pointer',
                borderColor: isActive ? 'var(--color-accent)' : undefined,
                boxShadow: isActive ? '0 0 0 1px var(--color-accent), 0 4px 20px var(--color-accent-glow)' : undefined,
              }}
              onClick={() => !loading && handleGenerate(f.key)}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex rounded-xl p-2.5 transition-transform group-hover:scale-110" style={{ background: `${f.color}15`, color: f.color }}>
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Icon size={18} />}
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>{f.label}</h3>
                    {hasExport && <span className="text-[10px] font-bold" style={{ color: '#22c55e' }}>✓ Generated</span>}
                  </div>
                </div>
                {isActive && <div className="w-2 h-2 rounded-full" style={{ background: 'var(--color-accent)', boxShadow: '0 0 8px var(--color-accent-glow)' }} />}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
            </MagicBentoCard>
          )
        })}
      </div>

      {/* ══ Email Personalization Section ══ */}
      {activeFormat === 'email' && (
        <section className="bento animate-in delay-2 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowPersonalization(!showPersonalization)}
            className="w-full px-6 py-4 flex items-center justify-between group cursor-target"
          >
            <div className="flex items-center gap-3">
              <Building2 size={18} style={{ color: 'var(--color-accent)' }} />
              <div className="text-left">
                <h3 className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  Personalize Email Draft
                </h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Add company template, branding, and context for AI-tailored drafts
                </p>
              </div>
            </div>
            <ChevronDown
              size={18}
              style={{ color: 'var(--text-muted)', transform: showPersonalization ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.25s ease' }}
            />
          </button>

          {showPersonalization && (
            <div className="px-6 pb-6 space-y-5 border-t" style={{ borderColor: 'var(--border)' }}>
              {/* Template upload */}
              <div className="pt-5">
                <label className="block text-xs font-bold mb-2 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                  Email Template / Reference <span className="font-normal normal-case">(optional)</span>
                </label>
                <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                  Upload a .txt or .md file with your company's email template. AI will match the tone and structure.
                </p>
                {templateFile ? (
                  <div className="rounded-xl p-4" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <FileUp size={16} style={{ color: 'var(--color-accent)' }} />
                        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{templateFile.name}</span>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>({(templateFile.size / 1024).toFixed(1)}KB)</span>
                      </div>
                      <button type="button" onClick={removeTemplate} className="p-1 rounded-lg transition-all hover:bg-[var(--bg-tertiary)]">
                        <X size={14} style={{ color: 'var(--text-muted)' }} />
                      </button>
                    </div>
                    <pre className="max-h-28 overflow-auto text-xs p-2 rounded-lg whitespace-pre-wrap" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', fontFamily: "'Inter', sans-serif" }}>
                      {templateText.slice(0, 500)}{templateText.length > 500 ? '...' : ''}
                    </pre>
                  </div>
                ) : (
                  <label className="flex items-center justify-center rounded-xl border-2 border-dashed px-6 py-5 cursor-pointer transition-all hover:border-[var(--color-accent)] group"
                    style={{ borderColor: 'var(--border)', background: 'var(--bg-secondary)' }}>
                    <input ref={fileInputRef} type="file" accept=".txt,.md,.markdown" className="hidden" onChange={handleTemplateFile} />
                    <Upload size={20} style={{ color: 'var(--text-muted)' }} className="mr-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Upload .txt or .md template</span>
                  </label>
                )}
              </div>

              {/* Company details grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Company Name</label>
                  <input type="text" value={companyName} onChange={e => setCompanyName(e.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--color-accent)]/30"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Sender Name</label>
                  <input type="text" value={senderName} onChange={e => setSenderName(e.target.value)}
                    placeholder="e.g. Sanket Rotangar"
                    className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--color-accent)]/30"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Email Tone</label>
                <div className="flex gap-2 flex-wrap">
                  {['professional', 'friendly', 'concise', 'formal'].map(tone => (
                    <button key={tone} type="button" onClick={() => setEmailTone(tone)}
                      className="rounded-lg px-3.5 py-2 text-xs font-bold capitalize transition-all"
                      style={{
                        background: emailTone === tone ? 'var(--color-accent)' : 'var(--bg-secondary)',
                        color: emailTone === tone ? '#fff' : 'var(--text-secondary)',
                        border: `1px solid ${emailTone === tone ? 'var(--color-accent)' : 'var(--border)'}`,
                        boxShadow: emailTone === tone ? '0 2px 8px var(--color-accent-glow)' : 'none',
                      }}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                  Additional Notes / Context <span className="font-normal normal-case">(optional)</span>
                </label>
                <textarea value={additionalNotes} onChange={e => setAdditionalNotes(e.target.value)}
                  placeholder="e.g. Include our Q2 OKRs as context, mention the upcoming board meeting..."
                  className="w-full h-20 rounded-xl px-4 py-3 text-sm outline-none resize-none transition-all focus:ring-2 focus:ring-[var(--color-accent)]/30"
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                />
              </div>

              <button type="button" onClick={regenerateEmail} disabled={exportLoading['email']}
                className="btn-accent cursor-target">
                {exportLoading['email'] ? <><span className="spinner" /> Generating...</> : <><Mail size={16} /> Generate Personalized Email</>}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Preview */}
      <section className="bento px-6 py-6 animate-in delay-3">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            Preview: {formats.find((f) => f.key === activeFormat)?.label}
          </h2>
          {activeContent && (
            <button type="button" onClick={copyContent} className="btn-ghost btn-sm cursor-target">
              <Copy size={14} />{copied ? 'Copied!' : 'Copy'}
            </button>
          )}
        </div>

        {isLoading && (
          <div className="py-12 text-center">
            <Loader2 size={28} className="mx-auto animate-spin" style={{ color: 'var(--color-accent)' }} />
            <p className="text-sm mt-3" style={{ color: 'var(--text-muted)' }}>Generating {activeFormat} export with AI...</p>
          </div>
        )}

        {!isLoading && activeContent && (
          <pre className="max-h-[450px] overflow-auto rounded-xl p-5 text-sm leading-relaxed whitespace-pre-wrap"
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', fontFamily: "'Inter', sans-serif", border: '1px solid var(--border)' }}>
            {renderExportContent(activeContent)}
          </pre>
        )}

        {!isLoading && !activeContent && (
          <div className="py-12 text-center">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Click a format card above to generate this export.</p>
          </div>
        )}
      </section>
    </div>
  )
}

export default ExportsPage
