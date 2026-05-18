import {
  AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--clr-surface-2)',
      border: '1px solid var(--clr-border-2)',
      borderRadius: 'var(--radius-md)',
      padding: '10px 14px',
      fontSize: '0.78rem',
      boxShadow: 'var(--shadow-md)',
    }}>
      <p style={{ color: 'var(--clr-text-3)', marginBottom: '4px' }}>{label}</p>
      <p style={{ color: 'var(--clr-expense)', margin: 0, fontWeight: 500 }}>
        ₹{Number(payload[0]?.value).toLocaleString('en-IN')}
      </p>
    </div>
  )
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(d)
}

export default function DailyAreaChart({ data = [] }) {
  const formatted = data.map((d) => ({
    ...d,
    label: formatDate(d.date),
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={formatted}>
        <defs>
          <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#f87171" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#f87171" stopOpacity={0}   />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.04)" />
        <XAxis
          dataKey="label"
          tick={{ fill: 'var(--clr-text-3)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: 'var(--clr-text-3)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
          width={48}
        />
        <Tooltip
          content={<CustomTooltip />}
          cursor={{ stroke: 'rgba(255,255,255,0.08)', strokeWidth: 1 }}
        />
        <Area
          type="monotone"
          dataKey="amount"
          stroke="var(--clr-expense)"
          strokeWidth={2}
          fill="url(#expenseGradient)"
          dot={false}
          activeDot={{ r: 4, fill: 'var(--clr-expense)', strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}