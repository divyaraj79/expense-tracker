import { useState, useEffect } from 'react'
import Button from '../ui/Button'
import { useCategories } from '../../hooks/useCategories'

const EMPTY_FORM = {
  category_id: '',
  monthly_limit: '',
}

export default function BudgetForm({ initial, onSubmit, onCancel, isSubmitting, hasOverall, presetOverall }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const { data: categories = [] } = useCategories()

  const isEditing = !!initial

  useEffect(() => {
    if (initial) {
      setForm({
        category_id: initial.category?.id != null
          ? String(initial.category.id)
          : initial.category_id != null
          ? String(initial.category_id)
          : '',
        monthly_limit: initial.monthly_limit != null ? String(initial.monthly_limit) : '',
      })
    } else if (presetOverall) {
      // opened from "Set overall budget" prompt — pre-select Overall
      setForm({ ...EMPTY_FORM, category_id: '' })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [initial, presetOverall])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      monthly_limit: parseFloat(form.monthly_limit),
      category_id: form.category_id ? parseInt(form.category_id) : null,
    })
  }

  // What label to show for the locked category when editing
  const editingLabel = isEditing
    ? (initial.category?.name
        ? `${initial.category.icon ? initial.category.icon + ' ' : ''}${initial.category.name}`
        : '📊 Overall (all categories)')
    : null

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Category — locked when editing, selectable when creating */}
        <div>
          <label style={labelStyle}>Category</label>

          {isEditing ? (
            // Locked display — not a dropdown
            <div style={{
              padding: '9px 12px',
              background: 'var(--clr-surface-2)',
              border: '1px solid var(--clr-border)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              color: 'var(--clr-text-2)',
            }}>
              {editingLabel}
            </div>
          ) : (
            <select
              value={form.category_id}
              onChange={(e) => set('category_id', e.target.value)}
            >
              {/* Hide Overall option if one already exists */}
              {!hasOverall && (
                <option value="">📊 Overall (all categories)</option>
              )}
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon ? `${c.icon} ` : ''}{c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Limit */}
        <div>
          <label style={labelStyle}>Monthly Limit (₹)</label>
          <input
            type="number"
            value={form.monthly_limit}
            onChange={(e) => set('monthly_limit', e.target.value)}
            placeholder="0"
            required
            min="1"
            step="1"
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', paddingTop: '4px' }}>
          <Button variant="secondary" onClick={onCancel} type="button">
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={isSubmitting} disabled={isSubmitting}>
            {isEditing ? 'Save changes' : 'Create budget'}
          </Button>
        </div>

      </div>
    </form>
  )
}

const labelStyle = {
  display: 'block',
  fontSize: '0.8rem',
  fontWeight: 500,
  color: 'var(--clr-text-2)',
  marginBottom: '6px',
}