import { Menu, Moon, Sun, X, Brain } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useTheme } from '../ThemeContext'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Workspace', to: '/workspace' },
  { label: 'Summary', to: '/summary' },
  { label: 'Exports', to: '/exports' },
]

const TopNav = () => {
  const [open, setOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6 lg:px-10">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-5 py-3 sm:px-6 transition-all"
        style={{
          background: theme === 'dark' ? 'rgba(15,15,20,0.8)' : 'rgba(255,255,255,0.8)',
          backdropFilter: 'blur(16px) saturate(180%)',
          border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
          boxShadow: theme === 'dark' ? '0 4px 24px rgba(0,0,0,0.4)' : '0 4px 24px rgba(0,0,0,0.06)',
        }}
      >
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: '0 2px 12px rgba(99,102,241,0.35)',
            }}
          >
            <Brain size={18} />
          </span>
          <div>
            <p className="font-['Sora'] text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Meeting Mind</p>
            <p className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>AI Meeting Intelligence</p>
          </div>
        </NavLink>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 md:flex rounded-xl p-1" style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className="rounded-lg px-3.5 py-2 text-sm font-semibold transition-all"
              style={({ isActive }) => ({
                background: isActive ? 'var(--color-accent)' : 'transparent',
                color: isActive ? '#fff' : 'var(--text-secondary)',
                boxShadow: isActive ? '0 2px 10px rgba(99,102,241,0.3)' : 'none',
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center justify-center rounded-xl p-2.5 transition-all hover:scale-105"
            style={{
              color: 'var(--text-secondary)',
              background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
            }}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            onClick={() => setOpen((p) => !p)}
            className="inline-flex items-center justify-center rounded-xl p-2.5 md:hidden transition-all"
            style={{
              color: 'var(--text-secondary)',
              background: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
            }}
            aria-label="Toggle menu"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div
          className="mx-auto mt-2 max-w-6xl rounded-2xl p-2 md:hidden"
          style={{
            background: theme === 'dark' ? 'rgba(15,15,20,0.95)' : 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(16px)',
            border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
          }}
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 text-sm font-semibold mb-0.5 transition-all"
              style={({ isActive }) => ({
                background: isActive ? 'var(--color-accent)' : 'transparent',
                color: isActive ? '#fff' : 'var(--text-secondary)',
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  )
}

export default TopNav
