import { motion } from 'framer-motion'
import { staggerContainer } from '../../utils/variants'
import InsightCard from './InsightCard'
import { SectionSpinner } from '../ui/Spinner'
import EmptyState from '../ui/EmptyState'

function LightbulbIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <line x1="9" y1="18" x2="15" y2="18"/>
      <line x1="10" y1="22" x2="14" y2="22"/>
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>
    </svg>
  )
}

export default function InsightsPanel({ data, isLoading }) {
  return (
    <div style={{
      background: 'var(--clr-surface)',
      border: '1px solid var(--clr-border)',
      borderRadius: 'var(--radius-lg)',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <p style={{
        fontSize: '0.73rem',
        fontWeight: 500,
        color: 'var(--clr-text-3)',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        margin: 0,
        marginBottom: '16px',
      }}>
        AI Insights
      </p>

      {isLoading ? (
        <SectionSpinner height="120px" />
      ) : !data?.length ? (
        <EmptyState
          icon={<LightbulbIcon />}
          title="No insights yet"
          description="Add more transactions to get personalised spending insights."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
        >
          {data.map((insight, i) => (
            <InsightCard key={insight.id ?? i} insight={insight} />
          ))}
        </motion.div>
      )}
    </div>
  )
}