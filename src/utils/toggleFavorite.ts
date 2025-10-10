import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import type { Photo } from '@/types'
import { auth, db } from '@/config/firebase'
import { useGalleryStore } from '@/lib/galleryStore'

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
        // remove from favorites
        await deleteDoc(
          doc(db, 'users', id, 'collections', 'Favorites', 'photos', img.id),
        )
      } else {
        // add to favorites

        await setDoc(
          doc(db, 'users', id, 'collections', 'Favorites', 'photos', img.id),
          img,
        )
      }
    } catch (error) {}
  }
  // function handleClick() {
  //   setIsFavoriteBtnToggled((prev) => !prev)
  //   // setIsFavorite((prev) => !prev)
  // }
  return {
    isFavorite,
    isFavoriteBtnToggled,
    setIsFavoriteBtnToggled,
    toggleFavorites,
    // handleClick,
  }
}
