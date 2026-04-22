import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CheckCircle2, Clock, Loader2, Tag, Users, AlertCircle } from 'lucide-react'
import { api } from '../api'

const SharedMeetingPage = () => {
  const { shareToken } = useParams()
  const [meeting, setMeeting] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getSharedMeeting(shareToken)
        setMeeting(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [shareToken])

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl py-20 text-center">
        <Loader2 size={32} className="mx-auto animate-spin" style={{ color: 'var(--color-accent)' }} />
        <p className="text-sm mt-3" style={{ color: 'var(--text-muted)' }}>Loading shared meeting...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl py-20 text-center">
        <AlertCircle size={32} className="mx-auto mb-3" style={{ color: 'var(--color-error)' }} />
        <h1 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Meeting not found</h1>
        <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>{error}</p>
        <Link to="/" className="btn-accent">Go Home</Link>
      </div>
    )
  }

  const data = meeting.extracted_data

  return (
    <div className="mx-auto max-w-4xl space-y-5 animate-fadeInUp">
      {/* Header */}
      <section className="card px-5 py-5">
        <p className="section-label mb-1">Shared Meeting</p>
        <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
          {data?.title || meeting.title || 'Untitled Meeting'}
        </h1>
        <div className="flex items-center gap-2 mt-2">
          {meeting.meeting_type && (
            <span className="pill">
              <Tag size={12} />
              {meeting.meeting_type.replace(/_/g, ' ')}
            </span>
          )}
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {new Date(meeting.created_at).toLocaleDateString()}
          </span>
        </div>
      </section>

      {/* Summary */}
      {data?.summary && (
        <section className="card px-5 py-5">
          <h2 className="text-base font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Summary</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{data.summary}</p>
        </section>
      )}

      {/* Participants */}
      {data?.participants?.length > 0 && (
        <section className="card px-5 py-5">
          <h2 className="text-base font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Users size={16} style={{ color: 'var(--color-accent)' }} />
            Participants
          </h2>
          <div className="flex flex-wrap gap-2">
            {data.participants.map((p) => (
              <span key={p} className="pill">{p}</span>
            ))}
          </div>
        </section>
      )}

      {/* Action Items */}
      {data?.action_items?.length > 0 && (
        <section className="card px-5 py-5">
          <h2 className="text-base font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <CheckCircle2 size={16} style={{ color: 'var(--color-accent)' }} />
            Action Items
          </h2>
          <div className="space-y-2">
            {data.action_items.map((item, i) => (
              <div
                key={i}
                className="rounded-xl px-4 py-3 flex flex-wrap items-center gap-2"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
              >
                <span className="text-sm font-semibold flex-1" style={{ color: 'var(--text-primary)' }}>
                  {item.task || item.action || item}
                </span>
                {item.owner && (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}>
                    {item.owner}
                  </span>
                )}
                {item.deadline && (
                  <span className="text-xs font-medium flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                    <Clock size={12} /> {item.deadline}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Key Decisions */}
      {data?.key_decisions?.length > 0 && (
        <section className="card px-5 py-5">
          <h2 className="text-base font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Key Decisions</h2>
          <ul className="space-y-2">
            {data.key_decisions.map((d, i) => (
              <li key={i} className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                • {typeof d === 'string' ? d : d.decision || JSON.stringify(d)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="text-center py-4">
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Powered by Meeting Mind · AI Meeting Intelligence</p>
      </div>
    </div>
  )
}

export default SharedMeetingPage
