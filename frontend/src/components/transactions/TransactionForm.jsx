import { useState, useEffect } from 'react'
import Button from '../ui/Button'
import { useCategories } from '../../hooks/useCategories'

// Today's date in YYYY-MM-DD for the date input default
function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

const EMPTY_FORM = {
  title: '',
  amount: '',
  type: 'expense',
  date: todayISO(),
  category_id: '',
  note: '',
}

export default function TransactionForm({ initial, onSubmit, onCancel, isSubmitting }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const { data: categories = [] } = useCategories()

  // Populate form when editing an existing transaction
  useEffect(() => {
    if (initial) {
      setForm({
        title:  initial.title  || '',
        amount:       initial.amount       != null ? String(initial.amount) : '',
        type:         initial.type         || 'expense',
        date:         initial.date         ? initial.date.slice(0, 10) : todayISO(),
        category_id:  initial.category_id  != null ? String(initial.category_id) : '',
        note:        initial.note        || '',
      })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [initial])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      title:  form.title.trim(),
      amount:       parseFloat(form.amount),
      type:         form.type,
      note:        form.note.trim() || null,
      date:         form.date,
      category_id:  form.category_id ? parseInt(form.category_id) : null,
    })
  }

  // Filter categories by selected type so the list stays relevant
  const filteredCategories = categories.filter(
    (c) => !c.type || c.type === form.type
  )

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Type toggle */}
        <div>
          <label style={labelStyle}>Type</label>
          <div style={{
            display: 'flex',
            gap: '6px',
            background: 'var(--clr-surface-2)',
            border: '1px solid var(--clr-border)',
            borderRadius: 'var(--radius-md)',
            padding: '4px',
          }}>
            {['expense', 'income'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => { set('type', t); set('category_id', '') }}
                style={{
                  flex: 1,
                  padding: '7px',
                  border: 'none',
                  borderRadius: 'calc(var(--radius-md) - 2px)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: form.type === t ? 600 : 400,
                  background: form.type === t ? 'var(--clr-surface-3)' : 'transparent',
                  color: form.type === t
                    ? t === 'income' ? 'var(--clr-income)' : 'var(--clr-expense)'
                    : 'var(--clr-text-3)',
                  transition: 'all 0.15s',
                }}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label style={labelStyle}>title</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="e.g. Grocery run, Salary"
            required
            maxLength={120}
          />
        </div>

        {/* Amount + Date side by side */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Amount (₹)</label>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => set('amount', e.target.value)}
              placeholder="0"
              required
              min="0.01"
              step="0.01"
            />
          </div>
          <div>
            <label style={labelStyle}>Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
              required
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label style={labelStyle}>Category</label>
          <select
            value={form.category_id}
            onChange={(e) => set('category_id', e.target.value)}
          >
            <option value="">No category</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon ? `${c.icon} ` : ''}{c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Note */}
        <div>
          <label style={labelStyle}>Note <span style={{ color: 'var(--clr-text-3)', fontWeight: 400 }}>(optional)</span></label>
          <textarea
            value={form.note}
            onChange={(e) => set('note', e.target.value)}
            placeholder="Any extra detail…"
            rows={2}
            maxLength={300}
            style={{ resize: 'vertical', minHeight: '60px' }}
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', paddingTop: '4px' }}>
          <Button variant="secondary" onClick={onCancel} type="button">
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {initial ? 'Save changes' : 'Add transaction'}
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