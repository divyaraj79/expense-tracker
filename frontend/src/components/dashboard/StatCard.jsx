import { useEffect } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { fadeUp } from '../../utils/variants'

function AnimatedNumber({ value, prefix = '', suffix = '', decimals = 0 }) {
  const spring = useSpring(0, { stiffness: 60, damping: 18 })
  const display = useTransform(spring, (v) => {
    const formatted = new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(v)
    return `${prefix}${formatted}${suffix}`
  })

  useEffect(() => {
    spring.set(value)
  }, [value, spring])

  return <motion.span>{display}</motion.span>
}

export default function StatCard({
  label,
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  color = 'neutral',
  icon,
  trend,
}) {
  const colorMap = {
    income:  {
      text: 'var(--clr-income)',
      bg:   'var(--clr-income-soft)',
      border: 'rgba(52,211,153,0.15)',
    },
    expense: {
      text: 'var(--clr-expense)',
      bg:   'var(--clr-expense-soft)',
      border: 'rgba(248,113,113,0.15)',
    },
    accent:  {
      text: 'var(--clr-accent-2)',
      bg:   'var(--clr-accent-soft)',
      border: 'var(--clr-accent-glow)',
    },
    neutral: {
      text: 'var(--clr-text-2)',
      bg:   'var(--clr-surface-2)',
      border: 'var(--clr-border)',
    },
  }
  const c = colorMap[color] || colorMap.neutral

  return (
    <motion.div
      variants={fadeUp}
      style={{
        background: 'var(--clr-surface)',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontSize: '0.73rem',
          fontWeight: 500,
          color: 'var(--clr-text-3)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}>
          {label}
        </span>
        {icon && (
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: 'var(--radius-sm)',
            background: c.bg,
            border: `1px solid ${c.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: c.text,
            flexShrink: 0,
          }}>
            {icon}
          </div>
        )}
      </div>

      <div style={{
        fontSize: '1.65rem',
        fontWeight: 700,
        color: c.text,
        lineHeight: 1,
        letterSpacing: '-0.02em',
      }}>
        <AnimatedNumber
          value={value ?? 0}
          prefix={prefix}
          suffix={suffix}
          decimals={decimals}
        />
      </div>

      {trend != null && (
        <div style={{
          fontSize: '0.72rem',
          color: trend >= 0 ? 'var(--clr-income)' : 'var(--clr-expense)',
          display: 'flex',
          alignItems: 'center',
          gap: '3px',
        }}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% vs last month
        </div>
      )}
    </motion.div>
  )
}