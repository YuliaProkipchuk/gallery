import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { create } from 'zustand'
import type { Collections, Photo, PickedCollection } from '@/types/types'
import { RenderModes } from '@/types/types'
import { db } from '@/config/firebase'

type GalleryStoreState = {
  isLoading: boolean
  isError: boolean
  error: string | null
  data: Array<string>
  photos: Array<Photo>
  favorites: Array<Photo>
  collections: Array<Collections>
  pickedCollection: PickedCollection
  mode: RenderModes
  unsubscribePhotos: null | (() => void)
  unsubscribeFavorites: null | (() => void)
}

type GalleryStoreAction = {
  setLoading: (loading: boolean) => void
  setMode: (mode: RenderModes) => void
  setError: (error: string | null) => void
  setFavorites: (data: Array<Photo>) => void
  addCollection: (name: Collections) => void
  setCollections: (collections: Array<Collections>) => void
  chooseCollection: (item: PickedCollection) => void
  sortCollections: () => void
  deleteCollection: (name: string) => void
  updateCollection: (id: string, data: Partial<Collections>) => void
  subscribeToPhotos: (
    userId: string,
    collectionId: string,
    sortOrder: 'asc' | 'desc',
  ) => void
  subscribeToFavorites: (userId: string, sortOrder: 'asc' | 'desc') => void
  unsubscribeAll: () => void
}

export const useGalleryStore = create<GalleryStoreState & GalleryStoreAction>(
  (set, get) => ({
    isLoading: false,
    isError: false,
    error: null,
    data: [],
    favorites: [],
    photos: [],
    collections: [],
    pickedCollection: { name: 'All', id: 'All' },
    mode: RenderModes.FiveCols,
    unsubscribeFavorites: null,
    unsubscribePhotos: null,
    setMode(mode) {
      set({ mode })
    },
    setLoading(loading) {
      set({ isLoading: loading })
    },
    setFavorites(data) {
      set({ favorites: data })
    },
    setError(error) {
      set({ error })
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
    subscribeToPhotos(userId, collectionId, sortOrder) {
      set({ isLoading: true, isError: false })
      const unsubscribePhotos = get().unsubscribePhotos
      if (unsubscribePhotos) {
        unsubscribePhotos()
      }
      const photoRef = collection(
        db,
        'users',
        userId,
        'collections',
        collectionId,
        'photos',
      )
      const q = query(photoRef, orderBy('created_at', sortOrder))
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const photosSnapshot: Array<Photo> = snapshot.docs.map((ph) => ({
            id: ph.data().id,
            url: ph.data().url,
            created_at: ph.data().created_at,
          }))
          set({ photos: photosSnapshot })
          set({ isLoading: false, isError: false })
        },
        (error) => {
          set({
            isLoading: false,
            isError: true,
            photos: [],
          })
        },
      )
      set({ unsubscribePhotos: unsubscribe })
    },
    subscribeToFavorites(userId, sortOrder) {
      set({ isLoading: true, isError: false })
      const docRef = collection(
        db,
        'users',
        userId,
        'collections',
        'Favorites',
        'photos',
      )
      const q = query(docRef, orderBy('created_at', sortOrder))

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const photosSnapshot: Array<Photo> = snapshot.docs.map((ph) => ({
            id: ph.data().id,
            url: ph.data().url,
            created_at: ph.data().created_at,
          }))

          set({ favorites: photosSnapshot })
          set({ isLoading: false, isError: false })
        },
        (error) => {
          set({
            isLoading: false,
            isError: true,
            favorites: [],
          })
        },
      )

      set({ unsubscribeFavorites: unsubscribe })
    },
    unsubscribeAll() {
      const { unsubscribeFavorites, unsubscribePhotos } = get()

      if (unsubscribePhotos) {
        unsubscribePhotos()
      }

      if (unsubscribeFavorites) {
        unsubscribeFavorites()
      }
    },
  }),
)
