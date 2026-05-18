import { motion } from 'framer-motion'
import { staggerContainer, fadeUp } from '../utils/variants'

function TechBadge({ name }) {
  return (
    <span style={{
      padding: '4px 12px',
      borderRadius: '99px',
      background: 'var(--clr-accent-soft)',
      border: '1px solid var(--clr-accent-glow)',
      color: 'var(--clr-accent-2)',
      fontSize: '0.8rem',
      fontWeight: 500,
    }}>
      {name}
    </span>
  )
}

function FeatureRow({ icon, title, desc }) {
  return (
    <motion.div variants={fadeUp} style={{
      display: 'flex', gap: '16px', alignItems: 'flex-start',
      padding: '16px',
      background: 'var(--clr-surface-2)',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--clr-border)',
    }}>
      <div style={{
        width: '36px', height: '36px', flexShrink: 0,
        background: 'var(--clr-accent-soft)',
        border: '1px solid var(--clr-accent-glow)',
        borderRadius: 'var(--radius-md)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1rem',
      }}>
        {icon}
      </div>
      <div>
        <p style={{ margin: '0 0 4px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-text-1)' }}>
          {title}
        </p>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--clr-text-3)', lineHeight: 1.6 }}>
          {desc}
        </p>
      </div>
    </motion.div>
  )
}

const FEATURES = [
  { icon: '📊', title: 'Dashboard & Analytics', desc: 'Monthly income vs expense trends, category breakdowns, and daily spending area charts at a glance.' },
  { icon: '💸', title: 'Transaction Tracking', desc: 'Log income and expenses with categories, dates, and notes. Filter by month, type, or category.' },
  { icon: '🎯', title: 'Budget Management', desc: 'Set an overall monthly ceiling and per-category budgets with visual progress tracking.' },
  { icon: '🔍', title: 'Smart Insights', desc: 'Automatic alerts for budget overruns, spending trends, savings rate, and projected overspend.' },
  { icon: '🔐', title: 'Secure Auth', desc: 'JWT-based authentication with bcrypt password hashing. Your data stays yours.' },
]

const STACK = [
  'FastAPI', 'Python', 'SQLAlchemy', 'SQLite', 'Pydantic',
  'React 19', 'Vite', 'Zustand', 'React Query', 'Framer Motion', 'Recharts', 'Axios',
]

const linkStyle = {
  display: 'flex', alignItems: 'center', gap: '6px',
  fontSize: '0.82rem', color: 'var(--clr-text-2)',
  textDecoration: 'none',
  padding: '6px 12px',
  borderRadius: 'var(--radius-md)',
  background: 'var(--clr-surface-2)',
  border: '1px solid var(--clr-border)',
  transition: 'color 0.15s, border-color 0.15s',
}

export default function About() {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      style={{ maxWidth: '720px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '40px' }}
    >
      {/* Hero */}
      <motion.div variants={fadeUp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '48px', height: '48px',
            background: 'var(--clr-accent-soft)',
            border: '1px solid var(--clr-accent-glow)',
            borderRadius: '14px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--clr-accent-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: 'var(--clr-text-1)', letterSpacing: '-0.02em' }}>
              SpendWise
            </h1>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--clr-accent-2)', fontWeight: 500 }}>
              Track every rupee. Own every decision.
            </p>
          </div>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--clr-text-2)', lineHeight: 1.75, margin: 0 }}>
          SpendWise is a personal finance tracker built to make sense of where your money actually goes.
          It started as a way to brush up on full-stack development — and turned into something genuinely
          useful. It was truly fun. It gives you a clear picture of your income, expenses,
          budgets, and saving habits — all in one clean interface.
        </p>
      </motion.div>

      {/* Features */}
      <motion.div variants={fadeUp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <h2 style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--clr-text-3)', textTransform: 'uppercase', letterSpacing: '0.07em', margin: 0 }}>
          What it does
        </h2>
        <motion.div variants={staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {FEATURES.map((f) => (
            <FeatureRow key={f.title} {...f} />
          ))}
        </motion.div>
      </motion.div>

      {/* Stack */}
      <motion.div variants={fadeUp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <h2 style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--clr-text-3)', textTransform: 'uppercase', letterSpacing: '0.07em', margin: 0 }}>
          Tech Stack
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {STACK.map((t) => <TechBadge key={t} name={t} />)}
        </div>
      </motion.div>

      {/* Built by */}
      <motion.div variants={fadeUp} style={{
        padding: '24px',
        background: 'var(--clr-surface)',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-lg)',
        display: 'flex', flexDirection: 'column', gap: '12px',
      }}>
        <h2 style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--clr-text-3)', textTransform: 'uppercase', letterSpacing: '0.07em', margin: 0 }}>
          Built by
        </h2>
        <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--clr-text-1)', margin: 0 }}>
          Divyaraj Singh Jadav
        </p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <a
            href="https://github.com/divyaraj79"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
            onMouseEnter={e => {
              e.currentTarget.style.color = 'var(--clr-text-1)'
              e.currentTarget.style.borderColor = 'var(--clr-border-2)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = 'var(--clr-text-2)'
              e.currentTarget.style.borderColor = 'var(--clr-border)'
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/divyaraj-jadav-266420309/"
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
            onMouseEnter={e => {
              e.currentTarget.style.color = 'var(--clr-text-1)'
              e.currentTarget.style.borderColor = 'var(--clr-border-2)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = 'var(--clr-text-2)'
              e.currentTarget.style.borderColor = 'var(--clr-border)'
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
            LinkedIn
          </a>
        </div>
      </motion.div>
    </motion.div>
  )
}