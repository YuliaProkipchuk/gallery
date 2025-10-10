import { collection, doc, getDoc, getDocs } from 'firebase/firestore'
import { redirect } from '@tanstack/react-router'
import type { Collections } from '@/types'
import { auth, db } from '@/config/firebase'

export async function loadInitialData() {
  try {
    // console.log('layoutRoute loader: Очікування auth.authStateReady()')
    await auth.authStateReady()
    console.log(
      'layoutRoute loader: auth.authStateReady() завершено, auth.currentUser:',
      auth.currentUser,
    )
    if (!auth.currentUser) {
      return redirect({ to: '/' })
    }

    const id = auth.currentUser.uid
    // const userRef = doc(db, 'users', id)
    // const data = await getDoc(userRef)
    // console.log(data.data())

    const collectionsRef = collection(db, 'users', id, 'collections')

    const collectionsNamesQuery = await getDocs(collectionsRef)

    // console.log('collectionsName  ', collectionsNamesQuery)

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
    // console.log('collection names ', collectionsNames)

    return {
      collectionsNames,
    }
  } catch (error) {
    console.log(error)
    return null
  }
}
