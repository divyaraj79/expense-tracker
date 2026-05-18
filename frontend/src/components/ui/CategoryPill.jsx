/**
 * Displays a category as a colored pill with icon and name.
 * category: { name, color, icon? }
 */
export default function CategoryPill({ category, size = 'md' }) {
  if (!category) return null

  const sizes = {
    sm: { fontSize: '0.75rem', padding: '2px 8px', gap: '4px' },
    md: { fontSize: '0.8rem', padding: '3px 10px', gap: '5px' },
  }

  // Parse hex color for soft background
  const color = category.color || '#6366f1'
  const softBg = hexToRgba(color, 0.12)

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      borderRadius: '99px',
      background: softBg,
      color: color,
      fontWeight: 500,
      border: `1px solid ${hexToRgba(color, 0.2)}`,
      ...sizes[size],
    }}>
      {category.icon && (
        <span style={{ fontSize: '0.85em', lineHeight: 1 }}>{category.icon}</span>
      )}
      {category.name}
    </span>
  )
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  if (isNaN(r) || isNaN(g) || isNaN(b)) return `rgba(99,102,241,${alpha})`
  return `rgba(${r},${g},${b},${alpha})`
}
