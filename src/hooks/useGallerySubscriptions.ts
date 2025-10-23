import { useEffect } from 'react'
import { useGalleryStore } from '@/lib/stores/galleryStore'
import { authStore } from '@/lib/stores/userStore'

export function useGallerySubscriptions(
  collectionId: string,
  order: 'asc' | 'desc',
) {
  const user = authStore((state) => state.user)
  const subscribeToPhotos = useGalleryStore((state) => state.subscribeToPhotos)
  const subscribeToFavorites = useGalleryStore(
    (state) => state.subscribeToFavorites,
  )
  const unsubscribeAll = useGalleryStore((state) => state.unsubscribeAll)

  useEffect(() => {
    if (!user?.uid) return

    subscribeToPhotos(user.uid, collectionId, order)
    subscribeToFavorites(user.uid, order)

    return () => {
      unsubscribeAll()
    }
  }, [
    user?.uid,
    collectionId,
    order,
    subscribeToPhotos,
    subscribeToFavorites,
    unsubscribeAll,
  ])
}
