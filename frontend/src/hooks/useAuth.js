import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { login as apiLogin, register as apiRegister, getMe } from '../api/auth'

export function useLogin() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  return useMutation({
    mutationFn: apiLogin,
    onSuccess: async (data) => {
      // Store token first, then fetch user profile
      const { access_token } = data
      // Temporarily set token so getMe() interceptor works
      useAuthStore.setState({ token: access_token })
      try {
        const user = await getMe()
        setAuth(access_token, user)
      } catch {
        setAuth(access_token, null)
      }
      navigate('/dashboard', { replace: true })
    },
  })
}

export function useRegister() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  return useMutation({
    mutationFn: apiRegister,
    onSuccess: async (user) => {
      // After register, auto-login using the returned user email
      // Backend returns UserResponse on register, not a token
      // Navigate to login for user to sign in (keeps it simple + secure)
      navigate('/login', { replace: true, state: { registered: true } })
    },
  })
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  return () => {
    logout()
    navigate('/login', { replace: true })
  }
}