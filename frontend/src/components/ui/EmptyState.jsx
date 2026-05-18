import { motion } from 'framer-motion'
import { fadeUp } from '../../utils/variants'

export default function EmptyState({ icon, title, description, action }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        textAlign: 'center',
        gap: '12px',
      }}
    >
      {icon && (
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--clr-surface-2)',
          border: '1px solid var(--clr-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '4px',
          color: 'var(--clr-text-3)',
        }}>
          {icon}
        </div>
      )}
      <p style={{ fontWeight: 500, color: 'var(--clr-text-2)', fontSize: '0.9rem', margin: 0 }}>
        {title}
      </p>
      {description && (
        <p style={{ fontSize: '0.82rem', color: 'var(--clr-text-3)', margin: 0, maxWidth: '280px' }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: '8px' }}>{action}</div>}
    </motion.div>
  )
}
