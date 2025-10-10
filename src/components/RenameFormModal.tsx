import { DialogTitle } from '@radix-ui/react-dialog'
import { useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { Dialog, DialogContent, DialogFooter, DialogHeader } from './ui/dialog'
import LoadingSpinner from './LoadingSpinner'
import type { PickedCollection } from '@/types'
import { authStore } from '@/lib/userStore'
import { auth, db } from '@/config/firebase'

type RenameModalProps = {
  isOpen: boolean
  onClose: () => void
  currentCollection: PickedCollection
}
export function RenameFormModal({
  isOpen,
  onClose,
  currentCollection,
}: RenameModalProps) {
  const { collections, updateCollection } = authStore((state) => state)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<null | string>(null)

  async function renameCollection(newName: string) {
    const userId = auth.currentUser?.uid
    if (!userId) return

    try {
      setErrorMessage(null)
      if (!newName.trim()) throw new Error('Name is required')
      const isExisting = collections.find(
        (collection) => collection.name === newName,
      )

      if (isExisting)
        throw new Error('Collection with this name already exists')
      setIsLoading(true)

      const docRef = doc(
        db,
        'users',
        userId,
        'collections',
        currentCollection.id,
      )

      await updateDoc(docRef, {
        name: newName,
      })
      updateCollection(currentCollection.id, { name: newName })
      onClose()
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message)
      }
    } finally {
      setIsLoading(false)
    }
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const title = data.get('title') as string
    renameCollection(title)
  }
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-blur border-0 text-white w-[90%] sm:w-[400px]">
        <DialogHeader>
          <DialogTitle>Rename collection</DialogTitle>
        </DialogHeader>
        <form className="w-full" onSubmit={handleFormSubmit}>
          <div className="mb-3 w-full">
            <input
              type="text"
              placeholder="ex: photos"
              name="title"
              defaultValue={currentCollection.name}
              className="w-full border border-white p-1 pl-2 mb-1 rounded"
            />
            {errorMessage && (
              <p className="text-sm text-red-400">{errorMessage}</p>
            )}
          </div>
          <DialogFooter>
            <button
              type='button'
              onClick={onClose}
              disabled={isLoading}
              className="p-1 px-3 rounded hover:cursor-pointer hover:bg-white hover:text-black transition-colors"
            >
             Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="border border-white p-1 px-3 rounded hover:cursor-pointer hover:bg-white hover:text-black transition-colors"
            >
              {!isLoading ? 'Save' : <LoadingSpinner size={20} />}
            </button>
            
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
