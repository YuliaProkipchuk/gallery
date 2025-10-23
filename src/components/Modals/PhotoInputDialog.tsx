import { useState } from 'react'
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import LoadingSpinner from '../Display/LoadingSpinner'
import type { Photo } from '@/types/types'
import { auth, db } from '@/config/firebase'
import { useGalleryStore } from '@/lib/stores/galleryStore'
import { authStore } from '@/lib/stores/userStore'

function PhotoInputDialog({
  isOpened,
  setOpened,
  photo,
}: {
  isOpened: boolean
  setOpened: () => void
  photo: File | string
}) {
  const url =
    typeof photo === 'string' ? photo : window.URL.createObjectURL(photo)
  const collections = useGalleryStore((state) => state.collections)
  const pickedCollection = useGalleryStore((state) => state.pickedCollection)
  const setCollections = useGalleryStore((state) => state.setCollections)

  const [isPending, setIsPending] = useState(false)
  const user = authStore((state) => state.user)

  async function addToDB(photoToAdd: Photo) {
    try {
      const id = user?.uid
      if (!id) throw new Error('Unathorized')

      await setDoc(
        doc(db, 'users', id, 'collections', 'All', 'photos', photoToAdd.id),
        photoToAdd,
      )
      await updateDoc(doc(db, 'users', id, 'collections', 'All'), {
        updated_at: serverTimestamp(),
      })
      if (pickedCollection.name !== 'All') {
        await setDoc(
          doc(
            db,
            'users',
            id,
            'collections',
            pickedCollection.id,
            'photos',
            photoToAdd.id,
          ),
          photoToAdd,
        )
        await updateDoc(
          doc(db, 'users', id, 'collections', pickedCollection.id),
          {
            updated_at: serverTimestamp(),
          },
        )
        let updatedCollections = structuredClone(collections)
        updatedCollections = updatedCollections.map((item) => {
          if (item.name === pickedCollection.name) {
            return {
              ...item,
              updated_at: new Date(Date.now()),
            }
          }
          return item
        })
        setCollections(updatedCollections)
      }
    } catch (error) {
      console.log(error)
    }
  }
  async function addPhoto() {
    setIsPending(true)
    const formData = new FormData()
    formData.append('file', photo)
    formData.append('upload_preset', 'gallery_preset')
    const cloudName = import.meta.env.VITE_CLOUD_NAME
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      },
    )
    if (!res.ok) {
      throw new Error('something went wrong')
    }
    const data = await res.json()
    const uploadedPhoto: Photo = {
      id: data.public_id,
      url: data.secure_url,
      created_at: data.created_at,
    }
    await addToDB(uploadedPhoto)
    toast.success('Added new photo')
    setIsPending(false)
    setOpened()
  }
  return (
    <Dialog open={isOpened} onOpenChange={setOpened}>
      <DialogContent className="bg-blur border-0 text-white w-[90%] sm:w-[400px]">
        <DialogHeader>
          <DialogTitle>Photo Preview</DialogTitle>
        </DialogHeader>
        <img
          src={url}
          alt="photo"
          className="w-full aspect-square object-cover"
        />
        <DialogFooter className="space-x-5 text-center block">
          <button
            className="cursor-pointer py-1 px-5 border border-white rounded-sm"
            onClick={setOpened}
          >
            Cancel
          </button>
          <button
            className="cursor-pointer   py-1 px-5 border border-white rounded-sm bg-white text-black text-center"
            onClick={addPhoto}
            disabled={isPending}
          >
            {isPending ? <LoadingSpinner size={20} /> : 'Add photo'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default PhotoInputDialog
