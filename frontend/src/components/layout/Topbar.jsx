// src/components/layout/Topbar.jsx
import { useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/transactions': 'Transactions',
  '/budgets': 'Budgets',
  '/about': 'About',
}

export default function Topbar() {
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const title = PAGE_TITLES[location.pathname] || 'Spendwise'

  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  return (
    <header style={{
      height: 'var(--topbar-height)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 28px',
      borderBottom: '1px solid var(--clr-border)',
      background: 'var(--clr-bg)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backdropFilter: 'blur(8px)',
    }}>
      <div>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--clr-text-1)', margin: 0 }}>
          {title}
        </h2>
        <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-3)', margin: 0, lineHeight: 1 }}>
          {monthLabel}
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          background: 'var(--clr-accent-soft)',
          border: '1px solid var(--clr-accent-glow)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--clr-accent-2)',
          fontWeight: 600,
          fontSize: '0.8rem',
          userSelect: 'none',
        }}>
          {getInitials(user?.full_name || user?.email || '?')}
        </div>
      </div>
    </header>
  )
}

function getInitials(name) {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}