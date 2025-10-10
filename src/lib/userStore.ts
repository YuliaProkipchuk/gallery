import { create } from 'zustand'
import type { User } from 'firebase/auth'
import type { Collections, PickedCollection } from '@/types'

export type UserState = {
  user: User | null | undefined
  isLoading: boolean
  collections: Array<Collections>
  pickedCollection: PickedCollection
}
export type UserActions = {
  setUser: (user: User | null) => void
  setLoading: (loadiing: boolean) => void
  logout: () => void
  addCollection: (name: Collections) => void
  setCollections: (collections: Array<Collections>) => void
  chooseCollection: (item: PickedCollection) => void
  sortCollections: () => void
  deleteCollection: (name: string) => void
  updateCollection: (id: string, data: Partial<Collections>) => void
}
export const authStore = create<UserState & UserActions>((set, get) => ({
  user: null,
  isLoading: true,
  collections: [],
  pickedCollection: { name: 'All', id: 'All' },
  setUser: (newUser: User | null) => {
    set({ user: newUser, isLoading: false })
  },
  logout: () => {
    set({ user: null, collections: [], isLoading: false })
  },
  addCollection(name) {
    set((state) => ({
      collections: [...state.collections, name],
    }))
  },
  deleteCollection(name) {
    set((state) => ({
      collections: state.collections.filter((c) => c.name !== name),
    }))
  },
 
  sortCollections() {
    set((state) => ({
      collections: [...state.collections].sort((a, b) => {
        const isASystem = a.name === 'All' || a.name === 'Favorites'
        const isBSystem = b.name === 'All' || b.name === 'Favorites'

        if (isASystem && !isBSystem) {
          return -1
        }
        if (!isASystem && isBSystem) {
          return 1
        }

        if (isASystem && isBSystem) {
          if (a.name === 'All') return -1
          if (b.name === 'All') return 1
          return 0
        }
        if (a.pinned !== b.pinned) {
          return Number(b.pinned) - Number(a.pinned)
        }
        return b.updated_at.getTime() - a.updated_at.getTime()
      }),
    }))
  },
  updateCollection(id, data) {
    const collections = get().collections.map((collection) => {
      if (collection.id === id) {
        return {
          ...collection,
          ...data,
        }
      }
      return collection
    })

    set({ collections })
    get().sortCollections()
  },
  setLoading: (loading) => {
    set({ isLoading: loading })
  },
  setCollections: (collections) => {
    set(() => ({
      collections: [...collections].sort((a, b) => {
        const isASystem = a.name === 'All' || a.name === 'Favorites'
        const isBSystem = b.name === 'All' || b.name === 'Favorites'

        if (isASystem && !isBSystem) {
          return -1
        }
        if (!isASystem && isBSystem) {
          return 1
        }

        if (isASystem && isBSystem) {
          if (a.name === 'All') return -1
          if (b.name === 'All') return 1
          return 0
        }
        if (a.pinned !== b.pinned) {
          return Number(b.pinned) - Number(a.pinned)
        }
        return b.updated_at.getTime() - a.updated_at.getTime()
      }),
    }))
  },
  chooseCollection(name) {
    set({ pickedCollection: name })
  },
}))
