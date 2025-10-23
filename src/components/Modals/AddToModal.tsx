import { DialogTitle } from '@radix-ui/react-dialog'
import { useEffect, useState } from 'react'
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { Dialog, DialogContent, DialogFooter, DialogHeader } from '../ui/dialog'
import LoadingSpinner from '../Display/LoadingSpinner'
import type { Collections, Photo, PickedCollection } from '@/types/types'
import { db } from '@/config/firebase'
import { useGalleryStore } from '@/lib/stores/galleryStore'
import { authStore } from '@/lib/stores/userStore'

type AddToModalProps = {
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
}: AddToModalProps) {
  const updateCollection = useGalleryStore((state) => state.updateCollection)
  const collections = useGalleryStore((state) => state.collections)
  const [isLoading, setIsLoading] = useState(false)
  const [isPending, setIsPending] = useState(false)

  const user = authStore((state) => state.user)
  const [selectedCollections, setSelectedCollections] = useState<
    Array<Collections>
  >([])
  const [availableCollections, setAvailableCollections] = useState<
    Array<Collections>
  >([])
  const existsInAllCollections = availableCollections.length === 0
  useEffect(() => {
    const userId = user?.uid
    if (!isOpen || !userId) return
    async function checkAvailability() {
      try {
        setIsLoading(true)
        const choices = collections.filter(
          (item) =>
            item.id !== 'All' &&
            item.id !== currentCollection.id &&
            !(item.id === 'Favorites' && isFavorite),
        )

        const checkPromises = choices.map(async (collection) => {
          const photoRef = doc(
            db,
            'users',
            userId!,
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
        const collectionsToAdd = checkResults
          .filter((r) => !r.exists)
          .map((c) => c.collection)
        setAvailableCollections(collectionsToAdd)
      } catch (error) {
      } finally {
        setIsLoading(false)
      }
    }
    checkAvailability()
  }, [
    user?.uid,
    isOpen,
    isFavorite,
    collections,
    currentCollection.id,
    photo.id,
  ])

  async function addPhotoToCollections() {
    const userId = user?.uid

    if (!userId || selectedCollections.length === 0) {
      return
    }

    try {
      setIsPending(true)
      const batch = writeBatch(db)

      selectedCollections.forEach((collection) => {
        const photoRef = doc(
          db,
          'users',
          userId,
          'collections',
          collection.id,
          'photos',
          photo.id,
        )

        batch.set(photoRef, {
          ...photo,
          created_at: serverTimestamp(),
        })

        const collectionRef = doc(
          db,
          'users',
          userId,
          'collections',
          collection.id,
        )
        batch.update(collectionRef, {
          updated_at: serverTimestamp(),
        })
      })

      await batch.commit()

      selectedCollections.forEach((collection) => {
        updateCollection(collection.id, {
          updated_at: new Date(),
        })
      })
      handleClick()
    } catch (error: unknown) {
    } finally {
      setIsPending(false)
    }
  }

  function selectCollection(item: Collections) {
    setSelectedCollections((prev) =>
      prev.find((collection) => collection.id === item.id)
        ? prev.filter((collection) => collection.id !== item.id)
        : [...prev, item],
    )
  }

  function handleClick() {
    setSelectedCollections([])
    setAvailableCollections([])
    onClose()
  }
  const isSelected = (id: string) =>
    selectedCollections.some((c) => c.id === id)
  return (
    <Dialog open={isOpen} onOpenChange={handleClick}>
      <DialogContent className="bg-blur border-0 text-white w-[90%] sm:w-[400px]">
        <DialogHeader>
          <DialogTitle>Add to collection</DialogTitle>
        </DialogHeader>
        {isLoading && <LoadingSpinner size={60} />}
        {!isLoading && existsInAllCollections && (
          <p>No collections available</p>
        )}
        {!isLoading && !existsInAllCollections && (
          <>
            <article className="w-full flex gap-2 flex-wrap">
              {availableCollections.map((item) => (
                <div
                  key={item.id}
                  className={` relative rounded-full ${isSelected(item.id) ? 'bg-blue-300' : 'bg-white'} px-4 py-1 text-black hover:cursor-pointer hover:bg-blue-500 hover-item`}
                  onClick={() => selectCollection(item)}
                >
                  {item.name}
                </div>
              ))}
            </article>
            <DialogFooter>
              <button
                className="border border-white p-1 px-3 rounded hover:cursor-pointer hover:bg-white hover:text-black transition-colors"
                onClick={addPhotoToCollections}
                disabled={isPending}
              >
                {!isPending ? 'Save' : <LoadingSpinner size={20} />}
              </button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
