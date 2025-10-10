import { collection, doc, onSnapshot } from 'firebase/firestore'
import { create } from 'zustand'
import type { Photo } from '@/types'
import { db } from '@/config/firebase'

type PhotoData = {
  [collectionName: string]: Array<string>
}
type GalleryStoreState = {
  isLoading: boolean
  isError: boolean
  error: string | null
  data: Array<string>
  favorites: Array<Photo>
  _unsubscribe: (() => void) | null
  _currentListeningCollection: string | null
}

type GalleryStoreAction = {
  setLoading: (loading: boolean) => void
  //   setIsError: (isError: boolean) => void
  setError: (error: string | null) => void
  setFavorites: (data: Array<Photo>) => void
  startListeningToCollection: (collectionName: string, userId: string) => void
  //   stopListening: () => void
}

export const useGalleryStore = create<GalleryStoreState & GalleryStoreAction>(
  (set, get) => ({
    isLoading: false,
    isError: false,
    error: null,
    data: [],
    favorites: [],
    _unsubscribe: null,
    _currentListeningCollection: null,
    setLoading(loading) {
      set({ isLoading: loading })
    },
    // setIsError(isError) {
    //   set({ isError })
    // },
    setFavorites(data) {
      set({ favorites: data })
    },
    setError(error) {
      set({ error })
    },
    startListeningToCollection(collectionName, userId) {
      const {
        _unsubscribe,
        setError,
        setLoading,
        _currentListeningCollection,
      } = get()
      if (_unsubscribe) {
        _unsubscribe()
      }
      if (!collectionName || !userId) {
        set({
          data: [],
          isLoading: false,
          isError: false,
          error: null,
          _unsubscribe: null,
          _currentListeningCollection: null,
        })
        return
      }
      if (_currentListeningCollection === collectionName) {
        return
      }
      setLoading(true)
      //   setIsError(false);
      setError(null)
      set({ _currentListeningCollection: collectionName })
      const docRef = collection(
        db,
        'users',
        userId,
        'collections',
        collectionName,
        'photos',
      )

      return onSnapshot(docRef, (querySnap) => {
        const photos: Array<Photo> = querySnap.docs.map((doc) => ({
          id: doc.data().id,
          url: doc.data().url,
          created_at: doc.data().created_at,
        }))

        set({ favorites: photos })
      })
    },
  }),
)
