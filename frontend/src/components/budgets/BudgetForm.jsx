import { useState, useEffect } from 'react'
import Button from '../ui/Button'
import { useCategories } from '../../hooks/useCategories'

const EMPTY_FORM = {
  category_id: '',
  monthly_limit: '',
}

export default function BudgetForm({ initial, onSubmit, onCancel, isSubmitting }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const { data: categories = [] } = useCategories()

  useEffect(() => {
    if (initial) {
      setForm({
        // category_id: initial.category_id != null ? String(initial.category_id) : '',
        category_id: initial.category?.id != null
          ? String(initial.category.id)
          : initial.category_id != null
          ? String(initial.category_id)
          : '',
        monthly_limit:      initial.monthly_limit      != null ? String(initial.monthly_limit)      : '',
      })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [initial])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      monthly_limit:      parseFloat(form.monthly_limit),
      category_id: form.category_id ? parseInt(form.category_id) : null,
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Category */}
        <div>
          <label style={labelStyle}>Category</label>
          <select
            value={form.category_id}
            onChange={(e) => set('category_id', e.target.value)}
          >
            <option value="">📊 Overall (all categories)</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon ? `${c.icon} ` : ''}{c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Amount */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Limit (₹)</label>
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
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', paddingTop: '4px' }}>
          <Button variant="secondary" onClick={onCancel} type="button">
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={isSubmitting} disabled={isSubmitting}>
            {initial ? 'Save changes' : 'Create budget'}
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