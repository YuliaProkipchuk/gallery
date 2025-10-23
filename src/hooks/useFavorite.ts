import { deleteDoc, doc, setDoc } from 'firebase/firestore'
import { useState } from 'react'
import type { Photo } from '@/types/types'
import { auth, db } from '@/config/firebase'
import { useGalleryStore } from '@/lib/stores/galleryStore'

export function useFavorite(image: Photo | null) {
  const [isFavoriteBtnToggled, setIsFavoriteBtnToggled] = useState(false)
  const favorites = useGalleryStore((state) => state.favorites)
  const isFavorite =
    image && favorites.find((ph) => ph.id === image.id) ? true : false

  async function toggleFavorites(img: Photo) {
    try {
      const id = auth.currentUser?.uid
      if (!id) throw new Error('Unathorized')
      if (isFavorite) {
        await deleteDoc(
          doc(db, 'users', id, 'collections', 'Favorites', 'photos', img.id),
        )
      } else {
        await setDoc(
          doc(db, 'users', id, 'collections', 'Favorites', 'photos', img.id),
          img,
        )
      }
    } catch (error) {}
  }
  return {
    isFavorite,
    isFavoriteBtnToggled,
    setIsFavoriteBtnToggled,
    toggleFavorites,
  }
}
