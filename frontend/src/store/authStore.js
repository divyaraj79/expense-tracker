import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,

      setAuth: (token, user) => set({ token, user }),

      setUser: (user) => set({ user }),

      logout: () => {
        set({ token: null, user: null })
      },
    }),
    {
      name: 'spendwise-auth',
      // Only persist token and user — no functions
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    }
  )
)