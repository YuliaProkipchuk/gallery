import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { GiPin } from 'react-icons/gi'
import { useState } from 'react'
import { TbEdit, TbPinFilled, TbPinnedOff } from 'react-icons/tb'
import { RiDeleteBin6Line } from 'react-icons/ri'
import { motion } from 'motion/react'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from './ui/context-menu'
import { RenameFormModal } from './RenameFormModal'
import { auth, db } from '@/config/firebase'
import { authStore } from '@/lib/userStore'

type Props = {
  isSelected: boolean
  onClick: () => void
  name: string
  isPinned: boolean
  id: string
  index: number
}
export function CollectionItem({
  isSelected,
  onClick,
  name,
  isPinned,
  id: collectionId,
  index,
}: Props) {
  const [pinned, setPinned] = useState(isPinned)
  const [isOpen, setIsOpen] = useState(false)
  const { updateCollection, deleteCollection } = authStore((state) => state)

  function handleOpenChange() {
    setTimeout(() => {
      setIsOpen((prev) => !prev)
    }, 100)
  }
  async function deleteCollectionWithPhotos() {
    const userId = auth.currentUser?.uid
    if (!userId) return
    const photosRef = collection(
      db,
      'users',
      userId,
      'collections',
      collectionId,
      'photos',
    )

    const photosSnapshot = await getDocs(photosRef)
    console.log(`📦 Знайдено ${photosSnapshot.size} фото`)

    // ✅ Видаляємо по 500 за раз
    const batches = []
    let batch = writeBatch(db)
    let operationCount = 0

    photosSnapshot.docs.forEach((photoDoc) => {
      batch.delete(photoDoc.ref)
      operationCount++

      // Кожні 500 операцій створюємо новий batch
      if (operationCount === 500) {
        batches.push(batch.commit())
        batch = writeBatch(db)
        operationCount = 0
      }
    })

    // Commit останній batch
    if (operationCount > 0) {
      batches.push(batch.commit())
    }

    // Виконуємо всі batches паралельно
    await Promise.all(batches)
    console.log(`✅ Видалено ${photosSnapshot.size} фото`)

    // Видаляємо документ колекції
    await deleteDoc(doc(db, 'users', userId, 'collections', collectionId))
    console.log('✅ Колекцію видалено')
    deleteCollection(collectionId)
  }

  async function togglePin(collectionName: string) {
    if (collectionName !== 'All' && collectionName !== 'Favorites') {
      const id = auth.currentUser?.uid
      if (id) {
        const docRef = doc(db, 'users', id, 'collections', collectionId)
        const docSnap = await getDoc(docRef)

        if (!docSnap.exists()) {
          console.error(`Колекція ${collectionName} не існує`)
          return
        }
        try {
          setPinned((prev) => !prev)
          await updateDoc(docRef, {
            pinned: !pinned,
          })
          updateCollection(collectionId, {
            updated_at: new Date(),
            pinned: !pinned,
          })
        } catch (error) {
          setPinned(false)
        }
      }
    }
  }
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation()
    togglePin(name)
  }
  if (name === 'All' || name === 'Favorites') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        // transition={{
        //   type: 'spring',
        //   damping: 20,
        //   stiffness: 300,
        // }}
        layout
        // layoutId={collectionId}
        className={` relative rounded-full ${isSelected ? 'bg-blue-200' : 'bg-white'} px-4 py-1 text-black cursor-pointer`}
        onClick={onClick}
      >
        {name}
        {pinned && (
          <span className="absolute rounded-full bg-white border border-black flex items-center justify-center -top-2 -right-1 p-[2px]">
            <GiPin />
          </span>
        )}
      </motion.div>
    )
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      // transition={{
      //   type: 'spring',
      //   damping: 20,
      //   stiffness: 300,
      //   delay: 0.1 * index,
      // }}
      layout
      onLayoutAnimationStart={() => console.log('🎬 START:', name)}
      onLayoutAnimationComplete={() => console.log('✅ DONE:', name)}
    >
      <ContextMenu>
        <ContextMenuTrigger>
          <div
            className={` relative rounded-full ${isSelected ? 'bg-blue-200' : 'bg-white'} px-4 py-1 text-black cursor-pointer`}
            onClick={onClick}
            // initial={{ opacity: 0, y: 40 }}
            // animate={{ opacity: 1, y: 0 }}
            // transition={{
            //   duration: 0.5,
            //   ease: 'easeInOut',
            //   delay: 0.1 * index,
            // }}
          >
            {name}
            {pinned && (
              <span className="absolute rounded-full bg-white border border-black flex items-center justify-center -top-2 -right-1 p-[2px] cursor-pointer">
                <GiPin />
              </span>
            )}
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem
            className="hover:cursor-pointer"
            onClick={handleClick}
          >
            {pinned ? (
              <>
                <TbPinnedOff /> Unpin
              </>
            ) : (
              <>
                <TbPinFilled /> Pin
              </>
            )}
          </ContextMenuItem>
          {name !== 'All' && name !== 'Favorites' && (
            <ContextMenuItem
              className="hover:cursor-pointer"
              onClick={deleteCollectionWithPhotos}
            >
              <RiDeleteBin6Line /> Delete collection
            </ContextMenuItem>
          )}
          <ContextMenuItem
            className="hover:cursor-pointer"
            onClick={handleOpenChange}
          >
            <TbEdit /> Rename
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <RenameFormModal
        isOpen={isOpen}
        onClose={handleOpenChange}
        currentCollection={{ name, id: collectionId }}
      />
    </motion.div>
  )
}
