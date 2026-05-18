/**
 * Displays a formatted currency amount colored by type.
 * type: 'income' | 'expense'
 */
export default function AmountBadge({ amount, type, size = 'md' }) {
  const isIncome = type === 'income'

  const sizes = {
    sm: { fontSize: '0.8rem', padding: '2px 8px' },
    md: { fontSize: '0.875rem', padding: '3px 10px' },
    lg: { fontSize: '1rem', padding: '4px 12px' },
  }

  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(Number(amount) || 0))

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '3px',
      fontWeight: 600,
      borderRadius: '99px',
      background: isIncome ? 'var(--clr-income-soft)' : 'var(--clr-expense-soft)',
      color: isIncome ? 'var(--clr-income)' : 'var(--clr-expense)',
      ...sizes[size],
    }}>
      {isIncome ? '+' : '−'}{formatted}
    </span>
  )
}
