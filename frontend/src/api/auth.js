import client from './client'

// POST /auth/register
export async function register({ full_name, email, password }) {
  const res = await client.post('/auth/register', { full_name, email, password })
  return res.data
}

// POST /auth/login  — backend uses OAuth2PasswordRequestForm (form-encoded)
export async function login({ email, password }) {
  const form = new URLSearchParams()
  form.append('username', email)
  form.append('password', password)

  const res = await client.post('/auth/login', form, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  return res.data // { access_token, token_type }
}

// GET /auth/me
export async function getMe() {
  const res = await client.get('/auth/me')
  return res.data
}