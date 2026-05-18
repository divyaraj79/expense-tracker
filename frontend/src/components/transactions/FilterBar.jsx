import { motion } from 'framer-motion'
import { fadeUp } from '../../utils/variants'

// Generates last N months as { value: 'YYYY-MM', label: 'Mon YYYY' }
function getMonthOptions(count = 12) {
  const options = []
  const now = new Date()
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(d)
    options.push({ value, label })
  }
  return options
}

const MONTH_OPTIONS = getMonthOptions(12)

const TYPE_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
]

export default function FilterBar({ filters, onChange }) {
  const setFilter = (key, value) => onChange({ ...filters, [key]: value })

  return (
    <motion.div
      variants={fadeUp}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap',
      }}
    >
      {/* Month picker */}
      <select
        value={filters.month || ''}
        onChange={(e) => setFilter('month', e.target.value)}
        style={{ width: 'auto', minWidth: '140px' }}
      >
        <option value="">All months</option>
        {MONTH_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Type toggle pills */}
      <div style={{
        display: 'flex',
        gap: '4px',
        background: 'var(--clr-surface)',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-md)',
        padding: '3px',
      }}>
        {TYPE_OPTIONS.map((opt) => {
          const isActive = (filters.type || '') === opt.value
          return (
            <button
              key={opt.value}
              onClick={() => setFilter('type', opt.value)}
              style={{
                padding: '5px 14px',
                borderRadius: 'calc(var(--radius-md) - 2px)',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: isActive ? 600 : 400,
                background: isActive ? 'var(--clr-surface-2)' : 'transparent',
                color: isActive
                  ? opt.value === 'income'
                    ? 'var(--clr-income)'
                    : opt.value === 'expense'
                    ? 'var(--clr-expense)'
                    : 'var(--clr-text-1)'
                  : 'var(--clr-text-3)',
                transition: 'all 0.15s',
              }}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}