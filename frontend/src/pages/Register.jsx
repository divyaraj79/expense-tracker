import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useRegister } from '../hooks/useAuth'

export default function Register() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [validationError, setValidationError] = useState(null)

  const registerMutation = useRegister()

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    if (validationError) setValidationError(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (form.password !== form.confirm_password) {
      setValidationError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setValidationError('Password must be at least 6 characters.')
      return
    }

    registerMutation.mutate({
      full_name: form.full_name,
      email: form.email,
      password: form.password,
    })
  }

  const serverError = registerMutation.error?.response?.data?.detail
    || (registerMutation.error ? 'Registration failed. Please try again.' : null)

  const displayError = validationError || serverError

  return (
    <div>
      <h2 style={{ marginBottom: '4px', fontSize: '1.15rem' }}>Create account</h2>
      <p style={{ fontSize: '0.85rem', color: 'var(--clr-text-3)', marginBottom: '24px' }}>
        Start tracking your finances
      </p>

      <AnimatePresence>
        {displayError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              background: 'var(--clr-expense-soft)',
              border: '1px solid rgba(248,113,113,0.2)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              fontSize: '0.85rem',
              color: 'var(--clr-expense)',
              marginBottom: '16px',
            }}
          >
            {displayError}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Full name */}
          <div>
            <label style={labelStyle}>Full name</label>
            <input
              type="text"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="Your name"
              required
              autoFocus
              autoComplete="name"
            />
          </div>

          {/* Email */}
          <div>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div>
            <label style={labelStyle}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min 6 characters"
                required
                autoComplete="new-password"
                style={{ paddingRight: '44px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                style={eyeBtnStyle}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>

          {/* Confirm password */}
          <div>
            <label style={labelStyle}>Confirm password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              name="confirm_password"
              value={form.confirm_password}
              onChange={handleChange}
              placeholder="Repeat password"
              required
              autoComplete="new-password"
            />
          </div>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={registerMutation.isPending}
            whileTap={{ scale: 0.98 }}
            style={{
              marginTop: '6px',
              width: '100%',
              padding: '11px',
              background: registerMutation.isPending
                ? 'var(--clr-surface-3)'
                : 'var(--clr-accent)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: registerMutation.isPending ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            {registerMutation.isPending ? (
              <>
                <SpinnerIcon />
                Creating account…
              </>
            ) : (
              'Create account'
            )}
          </motion.button>
        </div>
      </form>

      <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--clr-text-3)' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--clr-accent-2)', fontWeight: 500 }}>
          Sign in
        </Link>
      </p>
    </div>
  )
}

const labelStyle = {
  display: 'block',
  fontSize: '0.8rem',
  fontWeight: 500,
  color: 'var(--clr-text-2)',
  marginBottom: '6px',
}

const eyeBtnStyle = {
  position: 'absolute',
  right: '12px',
  top: '50%',
  transform: 'translateY(-50%)',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color: 'var(--clr-text-3)',
  padding: '4px',
  display: 'flex',
  alignItems: 'center',
}

function EyeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  )
}

function SpinnerIcon() {
  return (
    <svg
      width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.5"
      strokeLinecap="round"
      style={{ animation: 'spin 0.7s linear infinite' }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
    </svg>
  )
}