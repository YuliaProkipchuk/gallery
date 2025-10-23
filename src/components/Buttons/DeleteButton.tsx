import { RiDeleteBin6Line } from 'react-icons/ri'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import {
  deleteCompletely,
  deletePhotoFromCollection,
} from '@/utils/deletePhoto'
import { useGalleryStore } from '@/lib/stores/galleryStore'
import { authStore } from '@/lib/stores/userStore'

function DeleteButton({
  collectionName,
  photoId,
  onOpenChange,
}: {
  collectionName: string
  photoId: string
  onOpenChange: () => void
}) {
  const data = useGalleryStore((state) => state.collections)
  const user = authStore((state) => state.user)

  const collections = data.map((c) => c.id)

  const handleDelete = async () => {
    onOpenChange()
    const deletePromise = deletePhotoFromCollection(
      collectionName,
      photoId,
      collections,
      user!.uid,
    )

    toast.promise(deletePromise, {
      loading: 'Deleting image',
      success: 'The photo was deleted',
      error: 'Something went wrong',
    })

    try {
      await deletePromise
    } catch (error) {
      console.error('Помилка видалення:', error)
    }
  }

  const handleDeleteCompletely = async () => {
    const id = user?.uid
    onOpenChange()
    const deletePromise = deleteCompletely(photoId, id!, collections)
    toast.promise(deletePromise, {
      loading: 'Deleting image',
      success: 'The photo was deleted',
      error: 'Something went wrong',
    })

    try {
      await deletePromise
    } catch (error) {
      console.error('Помилка видалення:', error)
    }
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="px-6 py-2 text-white text-center text-2xl cursor-pointer">
        <RiDeleteBin6Line />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem className="cursor-pointer" onClick={handleDelete}>
          Delete from collection
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer text-red-500"
          onClick={handleDeleteCompletely}
        >
          Delete completely
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default DeleteButton
