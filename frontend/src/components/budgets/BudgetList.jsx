import { motion } from 'framer-motion'
import { staggerContainer } from '../../utils/variants'
import BudgetCard from './BudgetCard'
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

export default function BudgetList({ data, isLoading, onEdit, onDelete }) {
  if (isLoading) return <SectionSpinner height="240px" />

  if (!data?.length) {
    return (
      <EmptyState
        icon={<TargetIcon />}
        title="No budgets set"
        description="Create a budget to start tracking your spending limits by category."
      />
    )
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '16px',
      }}
    >
      {data.map((budget) => (
        <BudgetCard
          key={budget.id}
          budget={budget}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </motion.div>
  )
}