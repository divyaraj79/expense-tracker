import { motion } from 'framer-motion'
import { fadeUp } from '../../utils/variants'
import AmountBadge from '../ui/AmountBadge'
import CategoryPill from '../ui/CategoryPill'

function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d)
}

export default function TransactionCard({ transaction, onEdit, onDelete }) {
  return (
    <motion.div
      variants={fadeUp}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '14px 16px',
        background: 'var(--clr-surface)',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-md)',
        transition: 'border-color 0.18s',
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--clr-border-2)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--clr-border)'}
    >
      {/* Left — description + meta */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: '0.875rem',
          fontWeight: 500,
          color: 'var(--clr-text-1)',
          margin: 0,
          marginBottom: '5px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {transaction.title || 'Untitled'}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {transaction.category && (
            <CategoryPill category={transaction.category} size="sm" />
          )}
          <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-3)' }}>
            {formatDate(transaction.date)}
          </span>
        </div>
      </div>

      {/* Right — amount + actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        <AmountBadge amount={transaction.amount} type={transaction.type} size="sm" />

        <div style={{ display: 'flex', gap: '4px' }}>
          <ActionBtn onClick={() => onEdit(transaction)} title="Edit" color="var(--clr-text-3)" hoverColor="var(--clr-accent-2)">
            <EditIcon />
          </ActionBtn>
          <ActionBtn onClick={() => onDelete(transaction)} title="Delete" color="var(--clr-text-3)" hoverColor="var(--clr-expense)">
            <TrashIcon />
          </ActionBtn>
        </div>
      </div>
    </motion.div>
  )
}

function ActionBtn({ onClick, title, children, color, hoverColor }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color,
        padding: '5px',
        display: 'flex',
        alignItems: 'center',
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