import { MdArrowBackIosNew, MdArrowForwardIos } from 'react-icons/md'
import { FaHeart, FaRegHeart } from 'react-icons/fa'
import { useEffect } from 'react'
import DeleteButton from '../Buttons/DeleteButton'
import type { Photo } from '@/types/types'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useFavorite } from '@/hooks/useFavorite'
import { useGalleryStore } from '@/lib/stores/galleryStore'

type PhotoModalProps = {
  open: boolean
  onOpenChange: () => void
  images: Array<Photo>
  currentIndex: number
  setCurrentIndex: React.Dispatch<React.SetStateAction<number>>
}
export default function PhotoViewerModal({
  open,
  onOpenChange,
  images,
  currentIndex,
  setCurrentIndex,
}: PhotoModalProps) {
  const { isFavorite, toggleFavorites, setIsFavoriteBtnToggled } = useFavorite(
    images[currentIndex],
  )
  const isLoading = useGalleryStore((state) => state.isLoading)
  const pickedCollection = useGalleryStore((state) => state.pickedCollection)
  
  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))
  }
  const handleNext = () => {
    setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))
  }
  const handleKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      handleNext()
    }
    if (e.key === 'ArrowLeft') {
      handlePrev()
    }
  }
  useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => {
        document.body.style.pointerEvents = ''
        document.body.style.overflow = ''
        document.body.style.position = ''
        document.body.removeAttribute('data-scroll-locked')
      }, 100)

      return () => clearTimeout(timer)
    }
  }, [open])
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          w-full h-full max-w-none p-0 flex items-center justify-center bg-black/80 border-0 shadow-none rounded-none
          "
        style={{ minHeight: '100dvh' }}
      >
        <div
          className="relative flex items-center justify-center w-full h-full"
          onKeyDown={handleKeyPress}
        >
          <button
            onClick={handlePrev}
            className="
              absolute left-2 top-1/2 -translate-y-1/2 z-10
               hover:bg-white/30 rounded cursor-pointer  p-2 text-white
              "
            aria-label="Previous photo"
          >
            <MdArrowBackIosNew />
          </button>

          <div
            className="
              flex flex-col items-center justify-center px-5
              lg:w-screen  h-[80vh] mx-auto gap-2
            "
          >
            {!isLoading && (
              <img
                src={images[currentIndex].url}
                alt={`Photo ${currentIndex + 1}`}
                className="mx-auto w-fit lg:h-full rounded-lg"
              />
            )}
            <div className=" bottom-4 left-0 right-0 flex justify-center gap-4">
              <button
                className="px-6 py-2 text-white text-center text-2xl cursor-pointer"
                onClick={() => {
                  toggleFavorites(images[currentIndex])
                  setIsFavoriteBtnToggled((prev) => !prev)
                }}
              >
                {isFavorite ? <FaHeart /> : <FaRegHeart />}
              </button>
              <DeleteButton
                collectionName={pickedCollection.id}
                photoId={images[currentIndex].id}
                onOpenChange={onOpenChange}
              />
            </div>
          </div>

          <button
            onClick={handleNext}
            className="
              absolute right-2 top-1/2 -translate-y-1/2 z-10
               hover:bg-white/30 rounded cursor-pointer  p-2 text-white
              "
            aria-label="Next photo"
          >
            <MdArrowForwardIos />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
