import { RiDeleteBin6Line } from 'react-icons/ri'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import {
  deleteCompletely,
  deletePhotoFromCollection,
} from '@/utils/deletePhoto'
import { authStore } from '@/lib/userStore'
import { auth } from '@/config/firebase'
// import { toast } from 'sonner'

function DeleteButton({
  collectionName,
  photoId,
  onOpenChange,
}: {
  collectionName: string
  photoId: string
  onOpenChange: () => void
}) {
  const data = authStore((state) => state.collections)
  const collections = data.map((c) => c.id)

  const handleDelete = async () => {
     onOpenChange()
    const deletePromise = deletePhotoFromCollection(
      collectionName,
      photoId,
      collections
    );

    toast.promise(deletePromise, {
      loading: 'Видалення фото...',
      success: 'Фото успішно видалено з колекції',
      error: 'Не вдалося видалити фото',
    });

    try {
      const result = await deletePromise;

      // if (result?.success) {
      //   // ✅ Затримка перед закриттям
      //   await new Promise(resolve => setTimeout(resolve, 300));
      //   onOpenChange();
      // } 
    } catch (error) {
      console.error('Помилка видалення:', error);
    }
    // toast.success('Event has been created')
  }

  const handleDeleteCompletely = async () => {
    const id = auth.currentUser?.uid
    onOpenChange()
    const deletePromise = deleteCompletely(photoId, id!, collections)
    toast.promise(deletePromise, {
      loading: 'Видалення фото...',
      success: 'Фото успішно видалено з колекції',
      error: 'Не вдалося видалити фото',
    });

    try {
      const result = await deletePromise;

      // if (result?.success) {
      //   // ✅ Затримка перед закриттям
      //   await new Promise(resolve => setTimeout(resolve, 300));
      //   onOpenChange();
      // } 
    } catch (error) {
      console.error('Помилка видалення:', error);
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
