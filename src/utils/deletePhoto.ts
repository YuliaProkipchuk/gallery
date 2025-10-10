import { deleteDoc, doc, writeBatch } from 'firebase/firestore'
import { auth, db } from '@/config/firebase'

export async function deleteCompletely(
  photoId: string,
  id: string,
  collections: Array<string>,
) {
  const batch = writeBatch(db)
  collections.forEach((collection) => {
    const photoRef = doc(
      db,
      'users',
      id,
      'collections',
      collection,
      'photos',
      photoId,
    )
    batch.delete(photoRef)
  })

  try {
    await batch.commit()
    console.log('✅ Всі видалення успішні')
    return { success: true }
  } catch (error) {
    console.error('❌ Batch видалення не вдалося:', error)
    // ЖОДНЕ видалення не відбулося
    return { success: false, error }
  }
}
export async function deletePhotoFromCollection(
  collectionName: string,
  photoId: string,
  collections: Array<string>,

  // close
) {
  const id = auth.currentUser?.uid
  if (collectionName !== 'All') {
    try {
      // remove from favorites
      await deleteDoc(
        doc(db, 'users', id!, 'collections', collectionName, 'photos', photoId),
      )
      return { success: true }
    } catch (error) {
      console.log(error)
      return { success: false }
    }
  } else {
    await deleteCompletely(photoId, id!, collections)
  }
}
