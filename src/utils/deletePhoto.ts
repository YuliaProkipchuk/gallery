import { deleteDoc, doc, writeBatch } from 'firebase/firestore'
import { db } from '@/config/firebase'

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
    return { success: true }
  } catch (error) {
    return { success: false, error }
  }
}
export async function deletePhotoFromCollection(
  collectionName: string,
  photoId: string,
  collections: Array<string>,
  id: string,
) {
  if (collectionName !== 'All') {
    try {
      await deleteDoc(
        doc(db, 'users', id, 'collections', collectionName, 'photos', photoId),
      )
      return { success: true }
    } catch (error) {
      console.log(error)
      return { success: false, error }
    }
  } else {
    await deleteCompletely(photoId, id, collections)
  }
}
