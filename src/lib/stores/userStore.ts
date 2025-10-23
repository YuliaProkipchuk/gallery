import { create } from 'zustand'
import type { User } from 'firebase/auth'

export type UserState = {
  user: User | null | undefined
  isLoading: boolean
}
export type UserActions = {
  setUser: (user: User | null) => void
  setLoading: (loadiing: boolean) => void
  logout: () => void
}
export const authStore = create<UserState & UserActions>((set, get) => ({
  user: null,
  isLoading: true,
  setUser: (newUser: User | null) => {
    set({ user: newUser, isLoading: false })
  },
  logout: () => {
    set({ user: null, isLoading: false })
  },

  setLoading: (loading) => {
    set({ isLoading: loading })
  },
}))
