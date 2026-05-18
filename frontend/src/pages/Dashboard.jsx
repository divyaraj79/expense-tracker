import { motion } from 'framer-motion'
import { staggerContainer, fadeUp } from '../utils/variants'
import { useSummary, useMonthlyTrend, useCategoryBreakdown, useDailySpend } from '../hooks/useAnalytics'
import { useInsights } from '../hooks/useInsights'
import StatCard from '../components/dashboard/StatCard'
import InsightsPanel from '../components/dashboard/InsightsPanel'
import MonthlyBarChart from '../components/charts/MonthlyBarChart'
import CategoryPieChart from '../components/charts/CategoryPieChart'
import DailyAreaChart from '../components/charts/DailyAreaChart'
import { SectionSpinner } from '../components/ui/Spinner'

function IncomeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
    </svg>
  )
}
function ExpenseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>
    </svg>
  )
}
function NetIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>
    </svg>
  )
}
function TxIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
    </svg>
  )
}

function ChartCard({ title, subtitle, children, isLoading }) {
  return (
    <motion.div
      variants={fadeUp}
      style={{
        background: 'var(--clr-surface)',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px',
      }}
    >
      <div style={{ marginBottom: '16px' }}>
        <p style={{
          fontSize: '0.78rem',
          fontWeight: 500,
          color: 'var(--clr-text-3)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          margin: 0,
        }}>
          {title}
        </p>
        {subtitle && (
          <p style={{ fontSize: '0.78rem', color: 'var(--clr-text-3)', margin: '2px 0 0', opacity: 0.7 }}>
            {subtitle}
          </p>
        )}
      </div>
      {isLoading ? <SectionSpinner height="220px" /> : children}
    </motion.div>
  )
}

export default function Dashboard() {
  const summary   = useSummary()
  const trend     = useMonthlyTrend()
  const breakdown = useCategoryBreakdown()
  const daily     = useDailySpend()
  const insights  = useInsights()

  const s = summary.data
  const netColor = s ? (s.balance >= 0 ? 'income' : 'expense') : 'accent'

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
    >
      {/* Stat cards */}
      <motion.div
        variants={staggerContainer}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
          gap: '16px',
        }}
      >
        <StatCard label="Total Income"    value={s?.total_income ?? 0}    prefix="₹" color="income"  icon={<IncomeIcon />} />
        <StatCard label="Total Expenses"  value={s?.total_expense ?? 0}  prefix="₹" color="expense" icon={<ExpenseIcon />} />
        <StatCard
          label="Net Savings"
          value={Math.abs(s?.balance ?? 0)}
          prefix={s?.balance < 0 ? '−₹' : '₹'}
          color={netColor}
          icon={<NetIcon />}
        />
        {/* <StatCard label="Transactions"    value={s?.transaction_count ?? 0} color="accent" icon={<TxIcon />} /> */}
      </motion.div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <ChartCard title="Monthly Trend" subtitle="Income vs Expenses" isLoading={trend.isLoading}>
          <MonthlyBarChart data={trend.data ?? []} />
        </ChartCard>
        <ChartCard title="Spending by Category" subtitle="Current month" isLoading={breakdown.isLoading}>
          <CategoryPieChart data={breakdown.data ?? []} />
        </ChartCard>
      </div>

      {/* Daily spend + Insights */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '16px' }}>
        <ChartCard title="Daily Spending" subtitle="Last 30 days" isLoading={daily.isLoading}>
          <DailyAreaChart data={daily.data ?? []} />
        </ChartCard>
        <InsightsPanel data={insights.data} isLoading={insights.isLoading} />
      </div>
    </motion.div>
  )
}