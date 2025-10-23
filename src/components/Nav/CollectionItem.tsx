import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { useState } from 'react'
import { TbEdit, TbPinFilled, TbPinnedOff } from 'react-icons/tb'
import { RiDeleteBin6Line } from 'react-icons/ri'
import { motion } from 'motion/react'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '../ui/context-menu'
import { RenameFormModal } from '../Modals/RenameFormModal'
import { Badge } from './Badge'
import { db } from '@/config/firebase'
import { useGalleryStore } from '@/lib/stores/galleryStore'
import { authStore } from '@/lib/stores/userStore'

type Props = {
  isSelected: boolean
  onClick: () => void
  name: string
  isPinned: boolean
  id: string
}
export function CollectionItem({
  isSelected,
  onClick,
  name,
  isPinned,
  id: collectionId,
}: Props) {
  const [pinned, setPinned] = useState(isPinned)
  const [isOpen, setIsOpen] = useState(false)

  const updateCollection = useGalleryStore((state) => state.updateCollection)
  const deleteCollection = useGalleryStore((state) => state.deleteCollection)
  
  const user = authStore((state) => state.user)

  function handleOpenChange() {
    setTimeout(() => {
      setIsOpen((prev) => !prev)
    }, 100)
  }
  async function deleteCollectionWithPhotos() {
    const userId = user?.uid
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

    const batches = []
    let batch = writeBatch(db)
    let operationCount = 0

    photosSnapshot.docs.forEach((photoDoc) => {
      batch.delete(photoDoc.ref)
      operationCount++

      if (operationCount === 500) {
        batches.push(batch.commit())
        batch = writeBatch(db)
        operationCount = 0
      }
    })

    if (operationCount > 0) {
      batches.push(batch.commit())
    }

    await Promise.all(batches)

    await deleteDoc(doc(db, 'users', userId, 'collections', collectionId))
    deleteCollection(collectionId)
  }

  async function togglePin(collectionName: string) {
    if (collectionName !== 'All' && collectionName !== 'Favorites') {
      const id = user?.uid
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
        layout
      >
        <Badge
          isSelected={isSelected}
          name={name}
          onClick={onClick}
          pinned={pinned}
        />
      </motion.div>
    )
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      layout
    >
      <ContextMenu>
        <ContextMenuTrigger>
          <Badge
            isSelected={isSelected}
            name={name}
            onClick={onClick}
            pinned={pinned}
          />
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
