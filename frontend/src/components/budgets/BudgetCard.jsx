import { motion } from 'framer-motion'
import { fadeUp } from '../../utils/variants'

function EditIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}

function fmt(n) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR',
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(n ?? 0)
}

// ─── Overall Budget Banner ───────────────────────────────────────────────────
export function OverallBudgetCard({ budget, onEdit, onDelete }) {
  const spent = parseFloat(budget.spent) || 0
  const limit = parseFloat(budget.monthly_limit) || 0
  const pct   = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
  const over  = spent > limit

  const barColor = pct >= 100
    ? 'var(--clr-expense)'
    : pct >= 80
    ? 'var(--clr-warning)'
    : 'var(--clr-income)'

  const barBg = pct >= 100
    ? 'var(--clr-expense-soft)'
    : pct >= 80
    ? 'var(--clr-warning-soft)'
    : 'var(--clr-income-soft)'

  return (
    <motion.div
      variants={fadeUp}
      style={{
        background: 'var(--clr-surface)',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div>
          <p style={{
            fontSize: '0.72rem',
            fontWeight: 500,
            color: 'var(--clr-text-3)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            margin: 0,
          }}>
            Overall Budget
          </p>
          <p style={{
            fontSize: '0.8rem',
            color: 'var(--clr-text-3)',
            margin: '2px 0 0',
            opacity: 0.7,
          }}>
            Monthly spending ceiling across all categories
          </p>
        </div>

        <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
          <ActionBtn onClick={() => onEdit(budget)} title="Edit" color="var(--clr-text-3)" hoverColor="var(--clr-accent-2)">
            <EditIcon />
          </ActionBtn>
          <ActionBtn onClick={() => onDelete(budget)} title="Delete" color="var(--clr-text-3)" hoverColor="var(--clr-expense)">
            <TrashIcon />
          </ActionBtn>
        </div>
      </div>

      {/* Numbers row */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
        <span style={{ fontSize: '1.8rem', fontWeight: 700, color: barColor, letterSpacing: '-0.02em' }}>
          {fmt(spent)}
        </span>
        <span style={{ fontSize: '0.85rem', color: 'var(--clr-text-3)' }}>
          of {fmt(limit)}
        </span>
        <span style={{
          marginLeft: 'auto',
          fontSize: '0.78rem',
          color: over ? 'var(--clr-expense)' : pct >= 80 ? 'var(--clr-warning)' : 'var(--clr-text-3)',
        }}>
          {over
            ? `Over by ${fmt(spent - limit)}`
            : `${fmt(limit - spent)} remaining · ${pct.toFixed(0)}% used`
          }
        </span>
      </div>

      {/* Progress bar — full width */}
      <div style={{
        height: '8px',
        borderRadius: '99px',
        background: barBg,
        overflow: 'hidden',
      }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{
            height: '100%',
            borderRadius: '99px',
            background: barColor,
          }}
        />
      </div>
    </motion.div>
  )
}

// ─── Set Overall Budget Prompt ───────────────────────────────────────────────
export function SetOverallPrompt({ onClick }) {
  return (
    <motion.button
      variants={fadeUp}
      onClick={onClick}
      style={{
        width: '100%',
        background: 'transparent',
        border: '1.5px dashed var(--clr-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px 24px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        color: 'var(--clr-text-3)',
        transition: 'border-color 0.18s, color 0.18s',
        textAlign: 'left',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'var(--clr-accent-glow)'
        e.currentTarget.style.color = 'var(--clr-accent-2)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--clr-border)'
        e.currentTarget.style.color = 'var(--clr-text-3)'
      }}
    >
      <span style={{
        width: '32px', height: '32px',
        borderRadius: 'var(--radius-md)',
        border: '1.5px dashed currentColor',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.2rem', flexShrink: 0,
      }}>+</span>
      <div>
        <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 500 }}>
          Set an overall monthly budget
        </p>
        <p style={{ margin: '2px 0 0', fontSize: '0.78rem', opacity: 0.7 }}>
          Define a spending ceiling across all categories
        </p>
      </div>
    </motion.button>
  )
}

// ─── Category Budget Card ────────────────────────────────────────────────────
export default function BudgetCard({ budget, onEdit, onDelete }) {
  const spent = parseFloat(budget.spent)         || 0
  const limit = parseFloat(budget.monthly_limit) || 0
  const pct   = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
  const over  = spent > limit

  const barColor = pct >= 100
    ? 'var(--clr-expense)'
    : pct >= 80
    ? 'var(--clr-warning)'
    : 'var(--clr-income)'

  const barBg = pct >= 100
    ? 'var(--clr-expense-soft)'
    : pct >= 80
    ? 'var(--clr-warning-soft)'
    : 'var(--clr-income-soft)'

  return (
    <motion.div
      variants={fadeUp}
      style={{
        background: 'var(--clr-surface)',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        transition: 'border-color 0.18s',
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--clr-border-2)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--clr-border)'}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ minWidth: 0 }}>
          <p style={{
            fontSize: '0.875rem',
            fontWeight: 600,
            color: 'var(--clr-text-1)',
            margin: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {budget.category?.name ?? 'Uncategorized'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
          <ActionBtn onClick={() => onEdit(budget)} title="Edit" color="var(--clr-text-3)" hoverColor="var(--clr-accent-2)">
            <EditIcon />
          </ActionBtn>
          <ActionBtn onClick={() => onDelete(budget)} title="Delete" color="var(--clr-text-3)" hoverColor="var(--clr-expense)">
            <TrashIcon />
          </ActionBtn>
        </div>
      </div>

      {/* Spend vs limit */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontSize: '1.3rem', fontWeight: 700, color: barColor, letterSpacing: '-0.02em' }}>
          {fmt(spent)}
        </span>
        <span style={{ fontSize: '0.78rem', color: 'var(--clr-text-3)' }}>
          of {fmt(limit)}
        </span>
      </div>

      {/* Progress bar */}
      <div style={{
        height: '6px',
        borderRadius: '99px',
        background: barBg,
        overflow: 'hidden',
      }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{
            height: '100%',
            borderRadius: '99px',
            background: barColor,
          }}
        />
      </div>

      {/* Status label */}
      <p style={{
        fontSize: '0.73rem',
        margin: 0,
        color: over ? 'var(--clr-expense)' : pct >= 80 ? 'var(--clr-warning)' : 'var(--clr-text-3)',
      }}>
        {over
          ? `Over budget by ${fmt(spent - limit)}`
          : `${fmt(limit - spent)} remaining · ${pct.toFixed(0)}% used`
        }
      </p>
    </motion.div>
  )
}

function ActionBtn({ onClick, title, children, color, hoverColor }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: 'none', border: 'none', cursor: 'pointer',
        color, padding: '5px', display: 'flex', alignItems: 'center',
        borderRadius: 'var(--radius-sm)',
        transition: 'color 0.15s, background 0.15s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.color = hoverColor
        e.currentTarget.style.background = 'var(--clr-surface-2)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.color = color
        e.currentTarget.style.background = 'none'
      }}
    >
      {children}
    </button>
  )
}