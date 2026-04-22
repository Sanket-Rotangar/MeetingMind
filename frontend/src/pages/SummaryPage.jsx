import { CheckCircle2, Clock, Copy, Link as LinkIcon, ListChecks, Tag, TrendingUp, Users, Brain, MessageSquare } from 'lucide-react'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useMeeting } from '../componts/MeetingDataContext'

const SummaryPage = () => {
  const { meetingType, extractedData, classification, shareToken } = useMeeting()
  const [copied, setCopied] = useState(false)

  if (!extractedData) {
    return (
      <div className="mx-auto max-w-4xl animate-in">
        <section className="bento px-6 py-14 text-center">
          <Brain size={40} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
          <h1 className="text-2xl font-extrabold mb-2" style={{ color: 'var(--text-primary)' }}>No extraction data yet</h1>
          <p className="text-sm mb-6 max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Create a meeting in the Workspace and run AI extraction to see structured insights here.
          </p>
          <RouterLink to="/workspace" className="btn-accent">Go to Workspace</RouterLink>
        </section>
      </div>
    )
  }

  const data = extractedData
  const shareUrl = shareToken ? `${window.location.origin}/share/${shareToken}` : null

  const copyShareUrl = async () => {
    if (!shareUrl) return
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Header */}
      <section className="bento px-6 py-6 animate-in relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[250px] h-[250px] rounded-full blur-[100px] opacity-10 pointer-events-none" style={{ background: 'var(--color-accent)' }} />
        <div className="relative z-10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="section-label mb-2">Meeting intelligence</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {data.title || 'Untitled Meeting'}
              </h1>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {meetingType && (
                <span className="pill">
                  <Tag size={12} />
                  {meetingType.replace(/_/g, ' ')}
                </span>
              )}
              {classification?.confidence && (
                <span className="pill" style={{ background: 'rgba(34,197,94,0.12)', color: '#22c55e' }}>
                  <TrendingUp size={12} />
                  {Math.round(classification.confidence * 100)}% conf.
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stat cards — bento row */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 animate-in delay-1">
        {[
          { label: 'Action Items', value: data.action_items?.length || 0, color: 'var(--color-accent)' },
          { label: 'Participants', value: data.participants?.length || 0, color: 'var(--color-violet)' },
          { label: 'Decisions', value: data.key_decisions?.length || 0, color: 'var(--color-fuchsia)' },
          { label: 'Sentiment', value: data.sentiment || '—', color: data.sentiment === 'positive' ? '#22c55e' : data.sentiment === 'negative' ? '#ef4444' : 'var(--color-accent)', isText: true },
        ].map((s) => (
          <div key={s.label} className="bento px-4 py-5 text-center">
            <p className={`font-extrabold capitalize ${s.isText ? 'text-xl' : 'text-3xl'}`} style={{ color: s.color }}>{s.value}</p>
            <p className="text-[11px] font-bold mt-1.5 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Summary */}
      <section className="bento px-6 py-6 animate-in delay-2">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare size={16} style={{ color: 'var(--color-accent)' }} />
          <h2 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>Summary</h2>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{data.summary}</p>
      </section>

      {/* Participants */}
      {data.participants?.length > 0 && (
        <section className="bento px-6 py-6 animate-in delay-3">
          <h2 className="text-base font-extrabold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Users size={16} style={{ color: 'var(--color-accent)' }} /> Participants
          </h2>
          <div className="flex flex-wrap gap-2">
            {data.participants.map((p) => (<span key={p} className="pill">{p}</span>))}
          </div>
        </section>
      )}

      {/* Action Items */}
      {data.action_items?.length > 0 && (
        <section className="bento px-6 py-6 animate-in delay-3">
          <h2 className="text-base font-extrabold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <CheckCircle2 size={16} style={{ color: 'var(--color-accent)' }} /> Action Items
          </h2>
          <div className="space-y-2.5">
            {data.action_items.map((item, i) => (
              <div key={i} className="rounded-xl px-4 py-3.5 flex flex-wrap items-center gap-2.5 transition-all hover:translate-x-1"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                <span className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-xs font-bold" style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}>{i + 1}</span>
                <span className="text-sm font-semibold flex-1" style={{ color: 'var(--text-primary)' }}>{item.task || item.action || item}</span>
                {item.owner && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}>{item.owner}</span>
                )}
                {item.deadline && (
                  <span className="text-xs font-medium flex items-center gap-1" style={{ color: 'var(--text-muted)' }}><Clock size={11} /> {item.deadline}</span>
                )}
                {item.priority && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase" style={{
                    background: item.priority === 'high' ? 'rgba(239,68,68,0.12)' : item.priority === 'medium' ? 'rgba(245,158,11,0.12)' : 'var(--bg-tertiary)',
                    color: item.priority === 'high' ? '#ef4444' : item.priority === 'medium' ? '#f59e0b' : 'var(--text-muted)',
                  }}>{item.priority}</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Decisions + Follow-ups side by side */}
      <div className="grid gap-4 sm:grid-cols-2 animate-in delay-4">
        {data.key_decisions?.length > 0 && (
          <section className="bento px-6 py-6">
            <h2 className="text-base font-extrabold mb-3" style={{ color: 'var(--text-primary)' }}>Key Decisions</h2>
            <ul className="space-y-2">
              {data.key_decisions.map((d, i) => (
                <li key={i} className="text-sm flex items-start gap-2" style={{ color: 'var(--text-secondary)' }}>
                  <span className="mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--color-accent)' }} />
                  {typeof d === 'string' ? d : d.decision || JSON.stringify(d)}
                </li>
              ))}
            </ul>
          </section>
        )}
        {data.follow_ups?.length > 0 && (
          <section className="bento px-6 py-6">
            <h2 className="text-base font-extrabold mb-3" style={{ color: 'var(--text-primary)' }}>Follow-ups</h2>
            <ul className="space-y-2">
              {data.follow_ups.map((f, i) => (
                <li key={i} className="text-sm flex items-start gap-2" style={{ color: 'var(--text-secondary)' }}>
                  <span className="mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--color-violet)' }} />
                  {typeof f === 'string' ? f : f.item || JSON.stringify(f)}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Open questions */}
      {data.open_questions?.length > 0 && (
        <section className="bento px-6 py-6 animate-in delay-4">
          <h2 className="text-base font-extrabold mb-3" style={{ color: 'var(--text-primary)' }}>Open Questions</h2>
          <ul className="space-y-2">
            {data.open_questions.map((q, i) => (
              <li key={i} className="text-sm flex items-start gap-2" style={{ color: 'var(--text-secondary)' }}>
                <span className="mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--color-fuchsia)' }} />
                {typeof q === 'string' ? q : q.question || JSON.stringify(q)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Share link */}
      {shareUrl && (
        <section className="bento px-6 py-6 animate-in delay-5">
          <h2 className="text-base font-extrabold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <LinkIcon size={16} style={{ color: 'var(--color-accent)' }} /> Share this meeting
          </h2>
          <div className="flex items-center gap-2">
            <input readOnly value={shareUrl}
              className="flex-1 rounded-xl px-4 py-2.5 text-sm font-mono select-all outline-none"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }} />
            <button type="button" onClick={copyShareUrl} className="btn-ghost btn-sm">
              <Copy size={14} />{copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </section>
      )}

      {/* Next step */}
      <div className="text-center py-3">
        <RouterLink to="/exports" className="btn-accent text-base px-8 py-3.5">
          Generate Exports →
        </RouterLink>
      </div>
    </div>
  )
}

export default SummaryPage
