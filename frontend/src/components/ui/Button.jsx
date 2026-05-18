import { motion } from 'framer-motion'

/**
 * variant: 'primary' | 'secondary' | 'ghost' | 'danger'
 * size:    'sm' | 'md' | 'lg'
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  style = {},
  ...rest
}) {
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    fontWeight: 500,
    borderRadius: 'var(--radius-md)',
    border: '1px solid transparent',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: 'background 0.18s, color 0.18s, border-color 0.18s, opacity 0.18s',
    opacity: disabled || loading ? 0.55 : 1,
    whiteSpace: 'nowrap',
    fontFamily: 'var(--font)',
  }

  const sizes = {
    sm: { padding: '6px 12px', fontSize: '0.8rem' },
    md: { padding: '9px 16px', fontSize: '0.875rem' },
    lg: { padding: '11px 22px', fontSize: '0.95rem' },
  }

  const variants = {
    primary: {
      background: 'var(--clr-accent)',
      color: '#fff',
      borderColor: 'transparent',
    },
    secondary: {
      background: 'var(--clr-surface-2)',
      color: 'var(--clr-text-1)',
      borderColor: 'var(--clr-border)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--clr-text-2)',
      borderColor: 'transparent',
    },
    danger: {
      background: 'var(--clr-expense-soft)',
      color: 'var(--clr-expense)',
      borderColor: 'rgba(248,113,113,0.2)',
    },
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileTap={disabled || loading ? {} : { scale: 0.97 }}
      style={{ ...base, ...sizes[size], ...variants[variant], ...style }}
      {...rest}
    >
      {loading ? <SpinnerIcon /> : null}
      {children}
    </motion.button>
  )
}

function SpinnerIcon() {
  return (
    <svg
      width="14" height="14" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.5"
      strokeLinecap="round"
      style={{ animation: 'spin 0.7s linear infinite', flexShrink: 0 }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  )
}
