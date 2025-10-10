import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
// import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { CollectionItem } from './CollectionItem'
import type { FormEvent } from 'react'
import type { PickedCollection } from '@/types'
import { auth, db } from '@/config/firebase'
import { authStore } from '@/lib/userStore'

// const routeApi = getRouteApi('/home/')

function CollectionsNav() {
  const {
    addCollection,
    collections,
    pickedCollection,
    chooseCollection: setPickedCollection,
  } = authStore()

  const [isAddBtnClicked, setIsAddBtnClicked] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [collectionName, setCollectionName] = useState('')
  const [warning, setWarning] = useState('')
  // const navigate = useNavigate({ from: '/home/' })
  // const search = routeApi.useSearch()
  const visibleCollections = showAll ? collections : collections.slice(0, 10)
  const handleAddCollection = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      if (!collectionName.trim()) return
      const id = auth.currentUser?.uid
      if (!id) throw new Error('Unathorized')

      const collectionRef = doc(db, 'users', id, 'collections', collectionName)
      const docSnap = await getDoc(collectionRef)
      if (!docSnap.exists()) {
        await setDoc(doc(db, 'users', id, 'collections', collectionName), {
          name: collectionName,
          created_at: serverTimestamp(),
          updated_at: serverTimestamp(),
          pinned: false,
        })
        addCollection({
          id: collectionName,
          name: collectionName,
          pinned: false,
          created_at: new Date(Date.now()),
          updated_at: new Date(Date.now()),
        })
        setWarning('')
        setIsAddBtnClicked(false)
      } else {
        setWarning('Collection already exists')
      }
    } catch (error) {
      console.log(error)
    } finally {
      setCollectionName('')
    }
  }
  const chooseCollection = (collection: PickedCollection) => {
    setPickedCollection(collection)
  }
  return (
    <div className="text-white">
      <h1 className="text-2xl font-medium sm:text-[3rem]">
        Collections
        <span
          className="cursor-pointer inline-block ml-4"
          onClick={() => setIsAddBtnClicked((prev) => !prev)}
        >
          +
        </span>
      </h1>
      {isAddBtnClicked && (
        <form className="w-full py-5" onSubmit={handleAddCollection}>
          <input
            type="text"
            className="w-full outline-0 focus:outline-0 border-b border-white focus:border-b-2 pl-3"
            placeholder="ex. travel"
            value={collectionName}
            onChange={(e) => setCollectionName(e.target.value)}
            onBlur={() => setIsAddBtnClicked(false)}
            autoFocus
          />
          {warning && <p>{warning}</p>}
        </form>
      )}
      {collections.length > 0 && (
        <LayoutGroup>
          <motion.div
            layout
            className="flex flex-wrap gap-2 w-full py-5 items-end"
          >
            <AnimatePresence mode="popLayout">
              {visibleCollections.map((collection, index) => (
                <CollectionItem
                  key={collection.id} // ✅ Унікальний key
                  id={collection.id}
                  isSelected={pickedCollection.name === collection.name}
                  name={collection.name}
                  onClick={() => {
                    chooseCollection({
                      id: collection.id,
                      name: collection.name,
                    })
                    // navigate({
                    //   search: () => ({
                    //     sort: search.sort,
                    //     collection: collection.name,
                    //   }),
                    // })
                  }}
                  isPinned={collection.pinned}
                  index={index}
                />
              ))}
            </AnimatePresence>
            {collections.length > 10 && !showAll && (
              <p
                className="cursor-pointer font-medium"
                onClick={() => setShowAll(true)}
              >
                ...and {collections.length - 10} more
              </p>
            )}

            {showAll && (
              <p
                className="cursor-pointer font-medium"
                onClick={() => setShowAll(false)}
              >
                hide
              </p>
            )}
          </motion.div>
        </LayoutGroup>
      )}
    </div>
  )
}

export default CollectionsNav
