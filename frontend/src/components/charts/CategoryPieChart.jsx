import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div style={{
      background: 'var(--clr-surface-2)',
      border: '1px solid var(--clr-border-2)',
      borderRadius: 'var(--radius-md)',
      padding: '10px 14px',
      fontSize: '0.78rem',
      boxShadow: 'var(--shadow-md)',
    }}>
      <p style={{ color: 'var(--clr-text-2)', marginBottom: '4px', fontWeight: 500 }}>{d.category}</p>
      <p style={{ color: d.color || 'var(--clr-accent-2)', margin: 0 }}>
        ₹{Number(d.total).toLocaleString('en-IN')}&nbsp;
        <span style={{ color: 'var(--clr-text-3)' }}>({d.pct?.toFixed(1)}%)</span>
      </p>
    </div>
  )
}

export default function CategoryPieChart({ data = [] }) {
  return (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <div style={{ flexShrink: 0 }}>
        <ResponsiveContainer width={150} height={150}>
          <PieChart>
            <Pie
              data={data}
              dataKey="total"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={44}
              outerRadius={68}
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color || `hsl(${i * 47}, 60%, 55%)`} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '7px', minWidth: 0 }}>
        {data.slice(0, 6).map((entry, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              flexShrink: 0,
              background: entry.color || `hsl(${i * 47}, 60%, 55%)`,
            }} />
            <span style={{
              fontSize: '0.78rem',
              color: 'var(--clr-text-2)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flex: 1,
            }}>
              {entry.category}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-3)', flexShrink: 0 }}>
              {entry.pct?.toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}