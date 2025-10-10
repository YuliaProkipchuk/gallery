import { FaHeart, FaRegHeart } from 'react-icons/fa'
import { MdAddCircle } from 'react-icons/md'
import { motion } from 'motion/react'
import { useState } from 'react'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from './ui/context-menu'
import { AddToModal } from './AddToModal'
import type { Photo } from '@/types'
import { useFavorite } from '@/utils/toggleFavorite'
import { authStore } from '@/lib/userStore'
// при фетчингу фоток відстежити чи вона належить до категорії улюблених +-
function PhotoComponent({
  image,
  onOpenChange,
  index,
  shouldAnimate,
}: {
  image: Photo
  onOpenChange: () => void
  index: number
  shouldAnimate: boolean
}) {
  const { isFavorite, toggleFavorites } = useFavorite(image)
  const pickedCollection = authStore((state) => state.pickedCollection)
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenChange() {
    setTimeout(() => {
      setIsOpen((prev) => !prev)
    }, 100)
  }
  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger>
          <motion.div
            key={image.id}
            className="bg-black cursor-pointer relative"
            initial={
              shouldAnimate ? { opacity: 0, y: 60 } : { opacity: 1, y: 0 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={shouldAnimate ? { opacity: 0, x: -300 } : undefined}
            transition={shouldAnimate ? { duration: 0.6, delay: 0.08 * index, } : { duration: 0 }}
            whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
            // transition={{
            //   // Для initial → animate
            //   duration: 0.6,
            //   // ease: [0.25, 0.46, 0.45, 0.94],
            //   delay: 0.08 * index,
            // }}
            layout="position"
            layoutId={image.id}
          >
            <div
              className="absolute text-white text-center text-2xl top-2 right-2"
              onClick={() => toggleFavorites(image)}
            >
              {isFavorite ? <FaHeart /> : <FaRegHeart />}
            </div>
            <img
              src={image.url}
              alt="image"
              // loading="lazy"
              className="w-full aspect-square object-cover "
              onClick={onOpenChange}
            />
          </motion.div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem
            className="hover:cursor-pointer"
            onClick={handleOpenChange}
          >
            <MdAddCircle /> Add to collection
          </ContextMenuItem>
          <ContextMenuItem
            className="hover:cursor-pointer"
            onClick={() => toggleFavorites(image)}
          >
            {isFavorite ? (
              <>
                <FaRegHeart /> Dislike
              </>
            ) : (
              <>
                <FaHeart /> Like
              </>
            )}
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <AddToModal
        photo={image}
        currentCollection={pickedCollection}
        onClose={handleOpenChange}
        isOpen={isOpen}
        isFavorite={isFavorite}
      />
    </>
  )
}

export default PhotoComponent
