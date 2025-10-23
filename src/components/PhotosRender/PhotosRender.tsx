import { getRouteApi } from '@tanstack/react-router'
import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import NewPhotoForm from '../Modals/NewPhotoForm'
import AddPhotoIcon from '../Display/AddPhotoIcon'
import GridNav from '../Nav/GridNav'
import PhotoComponent from '../PhotoComponent/PhotoComponent'
import PhotoViewerModal from '../PhotoComponent/PhotoModal'
import { SkeletonPhotoComponent } from '../Display/SkeletonPhotoComponent'
import { Wrapper } from '../Display/Wrapper'
import { ImageSlider } from './ImageSlider'
import { RenderModes } from '@/types/types'
import { useGalleryStore } from '@/lib/stores/galleryStore'
import { useGallerySubscriptions } from '@/hooks/useGallerySubscriptions'

const routeApi = getRouteApi('/home/')
const RESET_DELAY = 200
function PhotosRender() {
  const photos = useGalleryStore((state) => state.photos)
  const pickedCollection = useGalleryStore((state) => state.pickedCollection)
  const isLoading = useGalleryStore((state) => state.isLoading)
  const mode = useGalleryStore((state) => state.mode)
  const setMode = useGalleryStore((state) => state.setMode)

  const [shouldAnimate, setShouldAnimate] = useState(true)
  const [isOpen, setIsOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

  const search = routeApi.useSearch()
  const order = search.sort ? 'asc' : 'desc'

  function handleSetMode(value: RenderModes) {
    setMode(value)
    setShouldAnimate(false)

    setTimeout(() => {
      setShouldAnimate(true)
    }, RESET_DELAY)
  }
  
  useGallerySubscriptions(pickedCollection.id, order)

  return (
    <>
      {photos.length > 0 && isOpen && (
        <PhotoViewerModal
          open={isOpen}
          onOpenChange={() => {
            setIsOpen((prev) => !prev)
          }}
          currentIndex={currentIndex}
          setCurrentIndex={setCurrentIndex}
          images={photos}
        />
      )}
      <GridNav setMode={handleSetMode} />
      {isLoading && mode !== RenderModes.Slider && (
        <Wrapper mode={mode}>
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonPhotoComponent key={i} />
          ))}
        </Wrapper>
      )}
      {photos.length === 0 && !isLoading && (
        <NewPhotoForm>
          <AddPhotoIcon />
        </NewPhotoForm>
      )}
      {photos.length > 0 && !isLoading && mode !== RenderModes.Slider && (
        <Wrapper mode={mode}>
          <AnimatePresence mode="popLayout">
            {photos.map((photo, index) => (
              <PhotoComponent
                key={photo.id}
                image={photo}
                onOpenChange={() => {
                  setCurrentIndex(index)
                  setIsOpen(true)
                }}
                index={index}
                shouldAnimate={shouldAnimate}
              />
            ))}
          </AnimatePresence>
        </Wrapper>
      )}
      {photos.length > 0 && !isLoading && mode === 'slider' && (
        <ImageSlider photos={photos} />
      )}
    </>
  )
}

export default PhotosRender
