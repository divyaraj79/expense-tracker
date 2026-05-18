import { motion } from 'framer-motion'
import { staggerContainer } from '../../utils/variants'
import TransactionCard from './TransactionCard'
import EmptyState from '../ui/EmptyState'
import { SectionSpinner } from '../ui/Spinner'

function ReceiptIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  )
}

export default function TransactionList({ data, isLoading, onEdit, onDelete }) {
  if (isLoading) return <SectionSpinner height="240px" />

  if (!data?.length) {
    return (
      <EmptyState
        icon={<ReceiptIcon />}
        title="No transactions found"
        description="Try changing the filters, or add your first transaction."
      />
    )
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
    >
      {data.map((tx) => (
        <TransactionCard
          key={tx.id}
          transaction={tx}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </motion.div>
  )
}