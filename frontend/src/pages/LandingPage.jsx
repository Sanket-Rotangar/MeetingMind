import {
  ArrowRight, Brain, FileAudio, FileText, ListChecks, Mail, MessageSquare,
  Share2, Sparkles, Zap, CheckCircle2, Clock, Users, BarChart3, Shield, Globe
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTheme } from '../ThemeContext'
import Waves from '../componts/Waves'
import MagicBentoCard from '../componts/MagicBentoCard'

const LandingPage = () => {
  const { theme } = useTheme()
  const waveColor = theme === 'dark' ? 'rgba(99, 102, 241, 0.12)' : 'rgba(99, 102, 241, 0.07)'

  return (
    <div className="space-y-24 pb-20">

      {/* ═══════════ HERO ═══════════ */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden -mx-4 sm:-mx-6 lg:-mx-10 -mt-[5rem] pt-[5rem]">
        <Waves lineColor={waveColor} waveSpeedX={0.012} waveSpeedY={0.004} waveAmpX={40} waveAmpY={20} xGap={12} yGap={36} />

        {/* Gradient orbs */}
        <div className="absolute top-20 left-1/4 w-[600px] h-[600px] rounded-full blur-[140px] opacity-20 pointer-events-none" style={{ background: 'var(--color-accent)' }} />
        <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] rounded-full blur-[120px] opacity-15 pointer-events-none" style={{ background: 'var(--color-violet)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full blur-[200px] opacity-10 pointer-events-none" style={{ background: 'var(--color-fuchsia)' }} />

        <div className="relative z-10 text-center max-w-5xl mx-auto px-4">
          {/* Pill */}
          <div className="animate-in delay-1">
            <span className="pill text-xs py-2.5 px-5" style={{ boxShadow: 'var(--shadow-md)', backdropFilter: 'blur(8px)' }}>
              <Sparkles size={13} style={{ color: 'var(--color-fuchsia)' }} />
              AI-Powered Meeting Intelligence Platform
            </span>
          </div>

          {/* Headline */}
          <h1 className="animate-in delay-2 mt-8 text-5xl sm:text-6xl lg:text-[4.5rem] font-extrabold leading-[1.05] tracking-tight">
            Turn meetings into<br />
            <span className="shimmer-text">actionable intelligence.</span>
          </h1>

          {/* Subhead */}
          <p className="animate-in delay-3 mt-7 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Upload audio or paste a transcript. Meeting Mind transcribes, classifies, and extracts structured insights — action items, decisions, and summaries.
          </p>

          {/* CTAs */}
          <div className="animate-in delay-4 mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link to="/workspace" className="btn-accent text-base px-8 py-4 cursor-target">
              <Brain size={18} />
              Start Processing
              <ArrowRight size={16} />
            </Link>
            <a href="#features" className="btn-ghost text-base px-8 py-4 cursor-target">
              See How It Works
            </a>
          </div>

          {/* Trust strip */}
          <div className="animate-in delay-5 mt-14 flex items-center justify-center gap-8 sm:gap-12 flex-wrap">
            {[
              { icon: Zap, label: '< 10s extraction' },
              { icon: Shield, label: '11+ meeting types' },
              { icon: Globe, label: '4 export formats' },
            ].map((b) => (
              <div key={b.label} className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                <b.icon size={16} style={{ color: 'var(--color-accent)' }} />
                {b.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ BENTO GRID ═══════════ */}
      <section id="features" className="mx-auto max-w-6xl px-4">
        <div className="text-center mb-14">
          <p className="section-label mb-3">What Meeting Mind does</p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Your entire meeting workflow.<br className="hidden sm:block" /> One platform.
          </h2>
        </div>

        {/* Row 1 — Hero feature + accent */}
        <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr] mb-4">
          <MagicBentoCard className="p-8 sm:p-10 flex flex-col justify-between min-h-[340px]">
            <div>
              <div className="inline-flex rounded-2xl p-3.5 mb-5" style={{ background: 'var(--color-accent-soft)' }}>
                <FileAudio size={26} style={{ color: 'var(--color-accent)' }} />
              </div>
              <h3 className="text-2xl sm:text-[1.75rem] font-extrabold mb-3" style={{ color: 'var(--text-primary)' }}>
                Audio → Intelligence Pipeline
              </h3>
              <p className="text-sm leading-relaxed max-w-md" style={{ color: 'var(--text-secondary)' }}>
                Upload any meeting recording. AssemblyAI transcribes with speaker diarization — who said what, when. Then OpenAI extracts structured insights automatically.
              </p>
            </div>
            <div className="mt-7 flex items-center gap-2.5 flex-wrap">
              {['Upload', 'Transcribe', 'Diarize', 'Extract'].map((step, i) => (
                <div key={step} className="flex items-center gap-2">
                  <span className="rounded-lg px-3.5 py-2 text-xs font-bold transition-all" style={{
                    background: i === 3 ? 'var(--color-accent)' : 'var(--bg-tertiary)',
                    color: i === 3 ? '#fff' : 'var(--text-secondary)',
                    boxShadow: i === 3 ? '0 2px 12px var(--color-accent-glow)' : 'none',
                  }}>
                    {step}
                  </span>
                  {i < 3 && <ArrowRight size={12} style={{ color: 'var(--text-muted)' }} />}
                </div>
              ))}
            </div>
          </MagicBentoCard>

          {/* Accent card */}
          <div className="bento bento-accent p-8 flex flex-col justify-between min-h-[340px] cursor-target">
            <div>
              <Brain size={36} className="mb-5 opacity-80" />
              <h3 className="text-2xl font-extrabold mb-3">Smart Classification</h3>
              <p className="text-sm leading-relaxed opacity-85">
                AI detects your meeting type — standup, sprint planning, brainstorm, 1-on-1, design review,
                and 6 more — then extracts data tailored to that specific format.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-2">
              {['standup', 'sprint', 'brainstorm', '1-on-1', 'design review', 'retrospective'].map((t) => (
                <span key={t} className="rounded-full px-3 py-1.5 text-xs font-bold bg-white/20 backdrop-blur-sm capitalize transition-all hover:bg-white/30">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2 — Three magic bento cards */}
        <div className="grid gap-4 sm:grid-cols-3 mb-4">
          <MagicBentoCard className="p-6">
            <div className="inline-flex rounded-xl p-2.5 mb-3" style={{ background: 'var(--color-accent-soft)' }}>
              <ListChecks size={20} style={{ color: 'var(--color-accent)' }} />
            </div>
            <h3 className="text-base font-extrabold mb-2" style={{ color: 'var(--text-primary)' }}>Action Items</h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Auto-detected tasks with owners, deadlines, and priority. Nothing falls through the cracks.
            </p>
            <div className="mt-4 space-y-2">
              {[
                { task: 'Lead API redesign', who: 'Rahul', date: 'May 15' },
                { task: 'Update documentation', who: 'Priya', date: 'May 20' },
              ].map((item) => (
                <div key={item.task} className="rounded-lg px-3 py-2 text-xs flex items-center justify-between" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    <CheckCircle2 size={11} className="inline mr-1.5" style={{ color: 'var(--color-success)' }} />
                    {item.task}
                  </span>
                  <span className="font-medium" style={{ color: 'var(--text-muted)' }}>
                    <Clock size={10} className="inline mr-1" />{item.date}
                  </span>
                </div>
              ))}
            </div>
          </MagicBentoCard>

          <MagicBentoCard className="p-6">
            <div className="inline-flex rounded-xl p-2.5 mb-3" style={{ background: 'var(--color-accent-soft)' }}>
              <Users size={20} style={{ color: 'var(--color-accent)' }} />
            </div>
            <h3 className="text-base font-extrabold mb-2" style={{ color: 'var(--text-primary)' }}>Speaker Diarization</h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Map generic speakers to real names. See who said what and who owns what.
            </p>
            <div className="mt-4 space-y-2">
              {[
                { from: 'Speaker A', to: 'Sanket' },
                { from: 'Speaker B', to: 'Priya' },
                { from: 'Speaker C', to: 'Rahul' },
              ].map((s) => (
                <div key={s.from} className="flex items-center gap-2 text-xs">
                  <span className="rounded-md px-2 py-1 font-mono" style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>{s.from}</span>
                  <ArrowRight size={10} style={{ color: 'var(--text-muted)' }} />
                  <span className="font-bold" style={{ color: 'var(--color-accent)' }}>{s.to}</span>
                </div>
              ))}
            </div>
          </MagicBentoCard>

          <MagicBentoCard className="p-6">
            <div className="inline-flex rounded-xl p-2.5 mb-3" style={{ background: 'var(--color-accent-soft)' }}>
              <BarChart3 size={20} style={{ color: 'var(--color-accent)' }} />
            </div>
            <h3 className="text-base font-extrabold mb-2" style={{ color: 'var(--text-primary)' }}>Rich Analytics</h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Sentiment analysis, confidence scoring, duration estimates, and structured participation data.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {[
                { label: 'Sentiment', value: 'Positive', color: '#22c55e' },
                { label: 'Confidence', value: '92%', color: 'var(--color-accent)' },
                { label: 'Duration', value: '35 min', color: 'var(--color-violet)' },
                { label: 'Items', value: '4 found', color: 'var(--color-fuchsia)' },
              ].map((m) => (
                <div key={m.label} className="rounded-lg px-2.5 py-2 text-center" style={{ background: 'var(--bg-secondary)' }}>
                  <p className="text-xs font-bold" style={{ color: m.color }}>{m.value}</p>
                  <p className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>{m.label}</p>
                </div>
              ))}
            </div>
          </MagicBentoCard>
        </div>

        {/* Row 3 — Share + Export */}
        <div className="grid gap-4 lg:grid-cols-[0.7fr_1.3fr]">
          <MagicBentoCard className="p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex rounded-2xl p-3 mb-4" style={{ background: 'var(--color-accent-soft)' }}>
                <Share2 size={24} style={{ color: 'var(--color-accent)' }} />
              </div>
              <h3 className="text-xl font-extrabold mb-2" style={{ color: 'var(--text-primary)' }}>One-Click Share</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Generate public links. Stakeholders view meeting outcomes without login or app install.
              </p>
            </div>
            <div className="mt-5 rounded-xl px-4 py-3 text-xs font-mono truncate" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
              meetingmind.app/share/a3f2e...
            </div>
          </MagicBentoCard>

          {/* Export showcase — dark bento */}
          <MagicBentoCard className="p-8 sm:p-10" style={{
            background: theme === 'dark' ? '#1a1a22' : '#0f0f14',
            borderColor: 'rgba(255,255,255,0.06)',
            color: '#f5f5f7'
          }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="inline-flex rounded-2xl p-3" style={{ background: 'rgba(99,102,241,0.15)' }}>
                <Zap size={24} style={{ color: 'var(--color-accent)' }} />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-white">Multi-Format Export</h3>
                <p className="text-xs text-gray-400">AI-generated, ready to send</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Mail, label: 'Email', desc: 'Professional follow-up', color: '#6366f1' },
                { icon: MessageSquare, label: 'Slack', desc: 'Concise with emojis', color: '#8b5cf6' },
                { icon: FileText, label: 'Notion', desc: 'Markdown + metadata', color: '#d946ef' },
                { icon: Clock, label: 'Agenda', desc: 'Follow-up schedule', color: '#22c55e' },
              ].map((e) => (
                <div key={e.label} className="rounded-xl p-4 border border-white/10 bg-white/5 backdrop-blur-sm transition-all hover:bg-white/10 hover:scale-[1.02]">
                  <e.icon size={20} style={{ color: e.color }} className="mb-2" />
                  <p className="text-sm font-bold text-white">{e.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{e.desc}</p>
                </div>
              ))}
            </div>
          </MagicBentoCard>
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4">
        <div className="text-center mb-14">
          <p className="section-label mb-3">How It Works</p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            From raw audio to structured intelligence
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { num: '01', icon: FileAudio, title: 'Input', desc: 'Upload audio or paste transcript. MP3, WAV, OGG, M4A, and more.' },
            { num: '02', icon: Sparkles, title: 'Process', desc: 'AssemblyAI transcribes with speaker labels. OpenAI classifies & extracts.' },
            { num: '03', icon: Users, title: 'Refine', desc: 'Map speakers to names. Review summary, decisions, and action items.' },
            { num: '04', icon: Zap, title: 'Export', desc: 'Generate Email, Slack, Notion, or agenda exports. Share via public link.' },
          ].map((step) => (
            <MagicBentoCard key={step.num} className="p-6 group">
              <span className="absolute -top-3 -right-2 text-[5rem] font-black opacity-[0.03] select-none pointer-events-none" style={{ color: 'var(--text-primary)' }}>
                {step.num}
              </span>
              <div className="relative z-10">
                <div className="inline-flex rounded-xl p-2.5 mb-4 transition-transform group-hover:scale-110" style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)' }}>
                  <step.icon size={22} />
                </div>
                <h3 className="text-lg font-extrabold mb-2" style={{ color: 'var(--text-primary)' }}>{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{step.desc}</p>
              </div>
            </MagicBentoCard>
          ))}
        </div>
      </section>

      {/* ═══════════ CTA ═══════════ */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="bento bento-accent p-10 sm:p-16 text-center relative overflow-hidden cursor-target">
          <div className="absolute top-0 right-0 w-[350px] h-[350px] rounded-full blur-[100px] bg-white/10 -translate-y-1/2 translate-x-1/3 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full blur-[100px] bg-black/10 translate-y-1/2 -translate-x-1/3 pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">
              Ready to transform your meetings?
            </h2>
            <p className="mt-5 text-base sm:text-lg opacity-90 max-w-xl mx-auto">
              Upload a recording or paste a transcript. Get structured, actionable intelligence in under 15 seconds.
            </p>
            <Link to="/workspace" className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-bold transition-all hover:-translate-y-1 hover:shadow-xl cursor-target" style={{ color: 'var(--color-accent)' }}>
              Open Workspace
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default LandingPage
