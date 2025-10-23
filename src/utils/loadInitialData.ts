import { collection, getDocs } from 'firebase/firestore'
import { redirect } from '@tanstack/react-router'
import type { Collections } from '@/types/types'
import { auth, db } from '@/config/firebase'

export async function loadInitialData() {
  try {
    await auth.authStateReady()

    if (!auth.currentUser) {
      return redirect({ to: '/' })
    }

    const id = auth.currentUser.uid

    const collectionsRef = collection(db, 'users', id, 'collections')

    const collectionsNamesQuery = await getDocs(collectionsRef)

    const collectionsNames: Array<Collections> = collectionsNamesQuery.docs.map(
      (document) => ({
        id: document.id,
        name: document.data().name,
        pinned: document.data().pinned,
        updated_at: document.data().updated_at.toDate(),
      }),
    )
    collectionsNames.sort((a, b) => {
      if (a.pinned !== b.pinned) {
        return Number(b.pinned) - Number(a.pinned)
      }
      return b.updated_at.getTime() - a.updated_at.getTime()
    })

    return {
      collectionsNames,
    }
  } catch (error) {
    console.log(error)
    return null
  }
}
