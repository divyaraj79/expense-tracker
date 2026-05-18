import { createContext, useContext, useState, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'

// ── Context ───────────────────────────────────────────────────────────────────

const ToastContext = createContext(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

// ── Provider ──────────────────────────────────────────────────────────────────

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(({ message, type = 'info', duration = 3500 }) => {
    const id = ++idRef.current
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => dismiss(id), duration)
    return id
  }, [dismiss])

  // Convenience shortcuts
  toast.success = (message, opts) => toast({ message, type: 'success', ...opts })
  toast.error   = (message, opts) => toast({ message, type: 'error',   ...opts })
  toast.info    = (message, opts) => toast({ message, type: 'info',    ...opts })

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {createPortal(<ToastStack toasts={toasts} dismiss={dismiss} />, document.body)}
    </ToastContext.Provider>
  )
}

// ── Stack ─────────────────────────────────────────────────────────────────────

function ToastStack({ toasts, dismiss }) {
  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      alignItems: 'flex-end',
      pointerEvents: 'none',
    }}>
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </AnimatePresence>
    </div>
  )
}

// ── Item ──────────────────────────────────────────────────────────────────────

const STYLES = {
  success: {
    border:  'rgba(52,211,153,0.25)',
    icon:    'var(--clr-income)',
    iconBg:  'var(--clr-income-soft)',
  },
  error: {
    border:  'rgba(248,113,113,0.25)',
    icon:    'var(--clr-expense)',
    iconBg:  'var(--clr-expense-soft)',
  },
  info: {
    border:  'rgba(96,165,250,0.25)',
    icon:    'var(--clr-info)',
    iconBg:  'var(--clr-info-soft)',
  },
}

function ToastItem({ toast, onDismiss }) {
  const s = STYLES[toast.type] || STYLES.info

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40, scale: 0.95 }}
      animate={{ opacity: 1, x: 0,  scale: 1    }}
      exit={{    opacity: 0, x: 40, scale: 0.95 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      onClick={onDismiss}
      style={{
        pointerEvents: 'all',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '11px 14px',
        background: 'var(--clr-surface)',
        border: `1px solid ${s.border}`,
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-md)',
        maxWidth: '320px',
        minWidth: '220px',
        userSelect: 'none',
      }}
    >
      {/* Icon */}
      <div style={{
        width: '26px',
        height: '26px',
        borderRadius: 'var(--radius-sm)',
        background: s.iconBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: s.icon,
        flexShrink: 0,
      }}>
        <ToastIcon type={toast.type} />
      </div>

      {/* Message */}
      <p style={{
        flex: 1,
        fontSize: '0.82rem',
        color: 'var(--clr-text-1)',
        margin: 0,
        lineHeight: 1.4,
      }}>
        {toast.message}
      </p>
    </motion.div>
  )
}

function ToastIcon({ type }) {
  if (type === 'success') return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
  if (type === 'error') return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}