import { DialogTitle } from '@radix-ui/react-dialog'
import { useState } from 'react'
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { Dialog, DialogContent, DialogFooter, DialogHeader } from './ui/dialog'
import type { Collections, Photo, PickedCollection } from '@/types'
import { authStore } from '@/lib/userStore'
import { auth, db } from '@/config/firebase'

type RenameModalProps = {
  isOpen: boolean
  onClose: () => void
  currentCollection: PickedCollection
  photo: Photo
  isFavorite: boolean
}
export function AddToModal({
  isOpen,
  onClose,
  currentCollection,
  photo,
  isFavorite,
}: RenameModalProps) {
  const { collections, updateCollection } = authStore((state) => state)

  const [selectedCollections, setSelectedCollections] = useState<
    Array<Collections>
  >([])
  const [isLoading, setIsLoading] = useState(false)

  async function addPhotoToCollections() {
    const userId = auth.currentUser?.uid

    if (!userId) {
      return { success: false }
    }

    if (selectedCollections.length === 0) {
      return { success: false }
    }

    try {
      const checkPromises = selectedCollections.map(async (collection) => {
        const photoRef = doc(
          db,
          'users',
          userId,
          'collections',
          collection.id,
          'photos',
          photo.id,
        )
        const photoSnap = await getDoc(photoRef)
        return {
          collection,
          exists: photoSnap.exists(),
        }
      })

      const checkResults = await Promise.all(checkPromises)

      // Фільтруємо лише колекції, де фото ще немає
      const collectionsToAdd = checkResults.filter((r) => !r.exists)
      setIsLoading(true)
      const batch = writeBatch(db)

      // ✅ Додаємо фото до кожної вибраної колекції
      collectionsToAdd.forEach((collection) => {
        // Додаємо фото в колекцію
        const photoRef = doc(
          db,
          'users',
          userId,
          'collections',
          collection.collection.id,
          'photos',
          photo.id,
        )

        batch.set(photoRef, {
          ...photo,
          created_at: serverTimestamp(), // Timestamp додавання
        })

        // Оновлюємо updated_at колекції
        const collectionRef = doc(
          db,
          'users',
          userId,
          'collections',
          collection.collection.id,
        )
        batch.update(collectionRef, {
          updated_at: serverTimestamp(),
        })
      })

      // ✅ Виконуємо всі операції одразу
      await batch.commit()

      console.log(`✅ Фото додано до ${selectedCollections.length} колекцій`)

      // ✅ Оновлюємо локальний стан для кожної колекції
      collectionsToAdd.forEach((collection) => {
        updateCollection(collection.collection.id, {
          updated_at: new Date(),
        })
      })

      return { success: true }
    } catch (error: any) {
      console.error('❌ Помилка додавання фото:', error)
      return { success: false, error }
    } finally {
      setIsLoading(false)
    }
  }

  function selectCollection(item: Collections) {
    const isSelected = selectedCollections.find(
      (collection) => collection.id === item.id,
    )
    let filtered: Array<Collections>
    if (isSelected) {
      filtered = selectedCollections.filter(
        (collection) => collection.id !== item.id,
      )
    } else {
      filtered = [...selectedCollections, item]
    }
    setSelectedCollections(filtered)
  }
  async function handleClick() {
    await addPhotoToCollections()
    handleClose()
  }
  function handleClose() {
    setSelectedCollections([])
    onClose()
  }
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-blur border-0 text-white w-[90%] sm:w-[400px]">
        <DialogHeader>
          <DialogTitle>Add to collection</DialogTitle>
        </DialogHeader>
        <article className="w-full flex gap-2 flex-wrap">
          {collections
            .filter(
              (item) =>
                item.id !== 'All' &&
                item.id !== currentCollection.id &&
                !(item.id === 'Favorites' && isFavorite),
            )
            .map((item) => (
              <div
                key={item.id}
                className={` relative rounded-full ${selectedCollections.find((c) => c.id === item.id) ? 'bg-blue-300' : 'bg-white'} px-4 py-1 text-black hover:cursor-pointer hover:bg-blue-500 hover-item`}
                onClick={() => selectCollection(item)}
              >
                {item.name}
              </div>
            ))}
        </article>
        <DialogFooter>
          <button
            className="border border-white p-1 px-3 rounded hover:cursor-pointer hover:bg-white hover:text-black transition-colors"
            onClick={handleClick}
          >
            Save
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
