import { useState } from 'react'
import { motion } from 'framer-motion'
import { staggerContainer, fadeUp } from '../utils/variants'

import {
  useBudgets,
  useCreateBudget,
  useUpdateBudget,
  useDeleteBudget,
} from '../hooks/useBudgets'
import { useToast } from '../components/ui/Toast'

import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import BudgetList from '../components/budgets/BudgetList'
import BudgetForm from '../components/budgets/BudgetForm'

export default function Budgets() {
  const toast = useToast()

  const [modalOpen,     setModalOpen]     = useState(false)
  const [editing,       setEditing]       = useState(null)
  const [deleting,      setDeleting]      = useState(null)
  const [presetOverall, setPresetOverall] = useState(false)

  const { data, isLoading }  = useBudgets()
  const createMutation       = useCreateBudget()
  const updateMutation       = useUpdateBudget()
  const deleteMutation       = useDeleteBudget()

  const overallBudget = data?.find((b) => b.category_id == null)
  const hasOverall    = !!overallBudget

  function openCreate() {
    setEditing(null)
    setPresetOverall(false)
    setModalOpen(true)
  }

  function openSetOverall() {
    setEditing(null)
    setPresetOverall(true)
    setModalOpen(true)
  }

  function openEdit(b) {
    setEditing(b)
    setPresetOverall(false)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditing(null)
    setPresetOverall(false)
  }

  function handleFormSubmit(formData) {
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, data: formData },
        {
          onSuccess: () => { closeModal(); toast.success('Budget updated') },
          onError:   () => toast.error('Failed to update budget'),
        }
      )
    } else {
      createMutation.mutate(formData, {
        onSuccess: () => { closeModal(); toast.success('Budget created') },
        onError:   () => toast.error('Failed to create budget'),
      })
    }
  }

  function confirmDelete() {
    if (!deleting) return
    deleteMutation.mutate(deleting.id, {
      onSuccess: () => { setDeleting(null); toast.success('Budget deleted') },
      onError:   () => toast.error('Failed to delete budget'),
    })
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  // Summary numbers
  const totalLimit = hasOverall
    ? parseFloat(overallBudget.monthly_limit) || 0
    : data?.reduce((s, b) => s + (parseFloat(b.monthly_limit) || 0), 0) ?? 0

  const totalSpent = hasOverall
    ? parseFloat(overallBudget.spent) || 0
    : data?.reduce((s, b) => s + (parseFloat(b.spent) || 0), 0) ?? 0

  const overCount = data?.filter(
    (b) => (parseFloat(b.spent) || 0) > (parseFloat(b.monthly_limit) || 0)
  ).length ?? 0

  return (
    <>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
      >
        {/* Header */}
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
            <h1 style={{ fontSize: '1.25rem', margin: 0 }}>Budgets</h1>
            <p style={{ fontSize: '0.8rem', color: 'var(--clr-text-3)', marginTop: '2px' }}>
              {data?.length ?? 0} {data?.length === 1 ? 'budget' : 'budgets'}
              {overCount > 0 && (
                <span style={{ color: 'var(--clr-expense)', marginLeft: '6px' }}>
                  · {overCount} over limit
                </span>
              )}
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={openCreate}>
            + New budget
          </Button>
        </motion.div>

        {/* Summary strip */}
        {!!data?.length && (
          <motion.div
            variants={fadeUp}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: '12px',
            }}
          >
            <SummaryChip label="Total budgeted" value={fmt(totalLimit)} color="var(--clr-text-2)" />
            <SummaryChip
              label="Total spent"
              value={fmt(totalSpent)}
              color={totalSpent > totalLimit ? 'var(--clr-expense)' : 'var(--clr-text-2)'}
            />
            <SummaryChip
              label="Remaining"
              value={fmt(Math.max(totalLimit - totalSpent, 0))}
              color="var(--clr-income)"
            />
          </motion.div>
        )}

        {/* Budget list */}
        <BudgetList
          data={data}
          isLoading={isLoading}
          onEdit={openEdit}
          onDelete={setDeleting}
          onSetOverall={openSetOverall}
        />
      </motion.div>

      {/* Create / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing
          ? 'Edit budget'
          : presetOverall
          ? 'Set overall budget'
          : 'New budget'
        }
      >
        <BudgetForm
          initial={editing}
          onSubmit={handleFormSubmit}
          onCancel={closeModal}
          isSubmitting={isSubmitting}
          hasOverall={hasOverall}
          presetOverall={presetOverall}
        />
      </Modal>

      {/* Delete confirm modal */}
      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete budget"
        maxWidth="380px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--clr-text-2)', margin: 0 }}>
            Delete the{' '}
            <strong style={{ color: 'var(--clr-text-1)' }}>
              {deleting?.category?.name ?? 'overall'}
            </strong>{' '}
            budget? This cannot be undone.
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

function SummaryChip({ label, value, color }) {
  return (
    <div style={{
      background: 'var(--clr-surface)',
      border: '1px solid var(--clr-border)',
      borderRadius: 'var(--radius-md)',
      padding: '12px 16px',
    }}>
      <p style={{ fontSize: '0.72rem', color: 'var(--clr-text-3)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 }}>
        {label}
      </p>
      <p style={{ fontSize: '1.05rem', fontWeight: 700, color, margin: 0, letterSpacing: '-0.01em' }}>
        {value}
      </p>
    </div>
  )
}

function fmt(n) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR',
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(n ?? 0)
}