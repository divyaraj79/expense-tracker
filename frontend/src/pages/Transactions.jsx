import { useState } from 'react'
import { motion } from 'framer-motion'
import { staggerContainer, fadeUp } from '../utils/variants'

import {
  useTransactions,
  useCreateTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
} from '../hooks/useTransactions'
import { useToast } from '../components/ui/Toast'

import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import FilterBar from '../components/transactions/FilterBar'
import TransactionList from '../components/transactions/TransactionList'
import TransactionForm from '../components/transactions/TransactionForm'

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function Transactions() {
  const toast = useToast()

  const [filters,  setFilters]  = useState({ month: currentMonth(), type: '' })
  const [modalOpen, setModalOpen] = useState(false)
  const [editing,   setEditing]   = useState(null)
  const [deleting,  setDeleting]  = useState(null)

  const { data, isLoading }  = useTransactions(filters)
  const createMutation       = useCreateTransaction()
  const updateMutation       = useUpdateTransaction()
  const deleteMutation       = useDeleteTransaction()

  function openCreate() { setEditing(null); setModalOpen(true) }
  function openEdit(tx) { setEditing(tx);   setModalOpen(true) }
  function closeModal() { setModalOpen(false); setEditing(null) }

  function handleFormSubmit(formData) {
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, data: formData },
        {
          onSuccess: () => { closeModal(); toast.success('Transaction updated') },
          onError:   () => toast.error('Failed to update transaction'),
        }
      )
    } else {
      createMutation.mutate(formData, {
        onSuccess: () => { closeModal(); toast.success('Transaction added') },
        onError:   () => toast.error('Failed to add transaction'),
      })
    }
  }

  function confirmDelete() {
    if (!deleting) return
    deleteMutation.mutate(deleting.id, {
      onSuccess: () => { setDeleting(null); toast.success('Transaction deleted') },
      onError:   () => toast.error('Failed to delete transaction'),
    })
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending
  const totalCount   = data?.length ?? 0

  return (
    <>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
      >
        {/* Header row */}
        <motion.div
          variants={fadeUp}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1 style={{ fontSize: '1.25rem', margin: 0 }}>Transactions</h1>
            <p style={{ fontSize: '0.8rem', color: 'var(--clr-text-3)', marginTop: '2px' }}>
              {totalCount} {totalCount === 1 ? 'entry' : 'entries'}
              {filters.month ? ` · ${formatMonthLabel(filters.month)}` : ''}
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={openCreate}>
            + Add transaction
          </Button>
        </motion.div>

        {/* Filter bar */}
        <FilterBar filters={filters} onChange={setFilters} />

        {/* List */}
        <TransactionList
          data={data}
          isLoading={isLoading}
          onEdit={openEdit}
          onDelete={setDeleting}
        />
      </motion.div>

      {/* Create / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? 'Edit transaction' : 'Add transaction'}
      >
        <TransactionForm
          initial={editing}
          onSubmit={handleFormSubmit}
          onCancel={closeModal}
          isSubmitting={isSubmitting}
        />
      </Modal>

      {/* Delete confirm modal */}
      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete transaction"
        maxWidth="380px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--clr-text-2)', margin: 0 }}>
            Delete{' '}
            <strong style={{ color: 'var(--clr-text-1)' }}>
              {deleting?.title || 'this transaction'}
            </strong>
            ? This cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button
              variant="danger"
              loading={deleteMutation.isPending}
              disabled={deleteMutation.isPending}
              onClick={confirmDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}

function formatMonthLabel(month) {
  const [y, m] = month.split('-')
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(
    new Date(Number(y), Number(m) - 1, 1)
  )
}