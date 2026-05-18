import { motion } from 'framer-motion'
import { fadeUp } from '../../utils/variants'

const SEVERITY = {
  info: {
    color:  'var(--clr-info)',
    bg:     'var(--clr-info-soft)',
    border: 'rgba(96,165,250,0.2)',
  },
  warning: {
    color:  'var(--clr-warning)',
    bg:     'var(--clr-warning-soft)',
    border: 'rgba(251,191,36,0.2)',
  },
  critical: {
    color:  'var(--clr-critical)',
    bg:     'var(--clr-critical-soft)',
    border: 'rgba(248,113,113,0.2)',
  },
  success: {
    color:  'var(--clr-income)',
    bg:     'var(--clr-income-soft)',
    border: 'rgba(52,211,153,0.2)',
  },
}

function InfoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  )
}
function WarningIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  )
}
function CriticalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="15" y1="9" x2="9" y2="15"/>
      <line x1="9" y1="9" x2="15" y2="15"/>
    </svg>
  )
}
function SuccessIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  )
}

const ICONS = {
  info: <InfoIcon />,
  warning: <WarningIcon />,
  critical: <CriticalIcon />,
  success: <SuccessIcon />,
}

export default function InsightCard({ insight }) {
  const severity = insight.severity || 'info'
  const s = SEVERITY[severity] || SEVERITY.info

  return (
    <motion.div
      variants={fadeUp}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        padding: '12px 14px',
        background: s.bg,
        border: `1px solid ${s.border}`,
        borderRadius: 'var(--radius-md)',
      }}
    >
      <div style={{ flexShrink: 0, marginTop: '1px', color: s.color }}>
        {ICONS[severity]}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        {insight.title && (
          <p style={{
            fontSize: '0.8rem',
            fontWeight: 600,
            color: s.color,
            margin: 0,
            marginBottom: '2px',
          }}>
            {insight.title}
          </p>
        )}
        <p style={{
          fontSize: '0.8rem',
          color: 'var(--clr-text-2)',
          margin: 0,
          lineHeight: 1.5,
        }}>
          {insight.detail}
        </p>
      </div>
    </motion.div>
  )
}