import { Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import Footer from './Footer'

export default function AuthLayout() {
  return (
    <div style={{
      minHeight: '100svh',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--clr-bg)',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'fixed',
        top: '-20%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '600px',
        height: '600px',
        background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      {/* Main content — centered and grows to fill space */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
        zIndex: 1,
      }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: '100%', maxWidth: '420px' }}
        >
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '44px', height: '44px',
              background: 'var(--clr-accent-soft)',
              border: '1px solid var(--clr-accent-glow)',
              borderRadius: '12px',
              marginBottom: '12px',
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--clr-accent-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--clr-text-1)', marginBottom: '4px' }}>
              SpendWise
            </h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--clr-text-3)' }}>
              Track every rupee. Own every decision.
            </p>
          </div>

          {/* Card */}
          <div style={{
            background: 'var(--clr-surface)',
            border: '1px solid var(--clr-border)',
            borderRadius: 'var(--radius-xl)',
            padding: '32px',
          }}>
            <Outlet />
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  )
}