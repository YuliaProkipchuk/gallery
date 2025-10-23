import { collection, getDocs } from 'firebase/firestore'
import type { Photo } from '@/types/types'
import { db } from '@/config/firebase'

export async function fetchFromCollection(collectionName: string, id: string) {
  try {
    const collectionRef = collection(
      db,
      'users',
      id,
      'collections',
      collectionName,
      'photos',
    )
    const photosQuery = await getDocs(collectionRef)
    const data: Array<Photo> = photosQuery.docs.map((document) => ({
      id: document.data().id,
      url: document.data().url,
      created_at: document.data().created_at,
    }))
    return data
  } catch (error) {
    console.log(error)
    return null
  }
}
