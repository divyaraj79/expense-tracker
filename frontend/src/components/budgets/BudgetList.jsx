import { motion } from 'framer-motion'
import { staggerContainer, fadeUp } from '../../utils/variants'
import BudgetCard, { OverallBudgetCard, SetOverallPrompt } from './BudgetCard'
import EmptyState from '../ui/EmptyState'
import { SectionSpinner } from '../ui/Spinner'

function TargetIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}

export default function BudgetList({ data, isLoading, onEdit, onDelete, onSetOverall }) {
  if (isLoading) return <SectionSpinner height="240px" />

  const overallBudget   = data?.find((b) => b.category_id == null)
  const categoryBudgets = data?.filter((b) => b.category_id != null) ?? []
  const hasAnyBudget    = !!data?.length

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
    >
      {/* Overall slot */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <p style={{
          fontSize: '0.72rem', fontWeight: 500,
          color: 'var(--clr-text-3)',
          textTransform: 'uppercase', letterSpacing: '0.06em',
          margin: 0,
        }}>
          Overall
        </p>
        {overallBudget
          ? <OverallBudgetCard budget={overallBudget} onEdit={onEdit} onDelete={onDelete} />
          : <SetOverallPrompt onClick={onSetOverall} />
        }
      </div>

      {/* Category budgets */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <p style={{
          fontSize: '0.72rem', fontWeight: 500,
          color: 'var(--clr-text-3)',
          textTransform: 'uppercase', letterSpacing: '0.06em',
          margin: 0,
        }}>
          By Category
        </p>

        {categoryBudgets.length === 0 && !hasAnyBudget ? (
          // No budgets at all — single empty state
          <motion.div variants={fadeUp}>
            <EmptyState
              icon={<TargetIcon />}
              title="No budgets set"
              description="Start by setting an overall monthly budget above, then add budgets for individual categories."
            />
          </motion.div>
        ) : categoryBudgets.length === 0 ? (
          // Overall exists but no category budgets
          <motion.div variants={fadeUp}>
            <EmptyState
              icon={<TargetIcon />}
              title="No category budgets yet"
              description="Add budgets for individual categories to track specific spending areas."
            />
          </motion.div>
        ) : (
          <motion.div
            variants={staggerContainer}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '16px',
            }}
          >
            {categoryBudgets.map((budget) => (
              <BudgetCard
                key={budget.id}
                budget={budget}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}