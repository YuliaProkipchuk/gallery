import { getRouteApi } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { AnimatePresence } from 'motion/react'
import NewPhotoForm from './NewPhotoForm'
import AddPhotoIcon from './AddPhotoIcon'
import GridNav from './GridNav'
import PhotoComponent from './PhotoComponent'
import PhotoViewerModal from './PhotoModal'
import { SkeletonPhotoComponent } from './SkeletonPhotoComponent'
import {ImageSlider} from './ImageSLider'
import type { Photo } from '@/types'
import { authStore } from '@/lib/userStore'
import { auth, db } from '@/config/firebase'
import { useGalleryStore } from '@/lib/galleryStore'
// +  розібратися з порядком виведення назв колекції
// +  фетчити фото з бд
// +  оновлення фетчингу
// +  рендерити фото
// +  лайкати фото
// +  навігація для вибору типів виведення фоток
// +- реалізувати різні типи виведення фоток + only need to do slider
// +  видалення фоток / later need to create mini server to delete photos on cloudinary -- два варіки: видалення суто з колекції (бек не потрібен) і видалення повністю (бек)
// +- при фетчингу фоток відстежити чи вона належить до категорії улюблених
// +  розібратися з великою кількістю колекцій (приховати)
// +  відкрити фото як модалку
// +  у фото-модалці додати можливість переключення між фотками за допомогою клавіатури та мишки
//    error handling
const routeApi = getRouteApi('/home/')

function PhotosRender() {
  const { pickedCollection } = authStore((state) => state)
  const setFavs = useGalleryStore((state) => state.setFavorites)
  const [mode, setMode] = useState('grid-cols-5')
  const [isLoading, setLoading] = useState(true)
  const [shouldAnimate, setShouldAnimate] = useState(true)
  const [photos, setPhotos] = useState<Array<Photo>>([])
  console.log(photos)
  const [isOpen, setIsOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const search = routeApi.useSearch()
  function handleSetMode(value: string) {
    setMode(value)
    setShouldAnimate(false)
  }

  useEffect(() => {
    const id = auth.currentUser?.uid
    setLoading(true)
    if (id) {
      const photoRef = collection(
        db,
        'users',
        id,
        'collections',
        pickedCollection.id,
        'photos',
      )
      const order = search.sort ? 'asc' : 'desc'
      const q = query(
        photoRef,
        orderBy('created_at', order), // Нові фото зверху
      )

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const photosSnapshot: Array<Photo> = snapshot.docs.map((ph) => ({
          id: ph.data().id,
          url: ph.data().url,
          created_at: ph.data().created_at,
        }))

        setPhotos(photosSnapshot)
        setTimeout(() => {
          setLoading(false)
        }, 200)
        // setLoading(false)
      })

      return () => unsubscribe()
    }
  }, [pickedCollection, search.sort])

  useEffect(() => {
    const id = auth.currentUser?.uid

    const docRef = collection(
      db,
      'users',
      id!,
      'collections',
      'Favorites',
      'photos',
    )

    const unsubscribe = onSnapshot(docRef, (snapshot) => {
      const photosSnapshot: Array<Photo> = snapshot.docs.map((ph) => ({
        id: ph.data().id,
        url: ph.data().url,
        created_at: ph.data().created_at,
      }))

      setFavs(photosSnapshot)
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (!isOpen) {
      // Затримка для завершення анімації закриття
      const timer = setTimeout(() => {
        document.body.style.pointerEvents = ''
        document.body.style.overflow = ''
        document.body.style.position = ''
        document.body.removeAttribute('data-scroll-locked')

        console.log('✅ Body відновлено після закриття модалки')
      }, 100)

      return () => clearTimeout(timer)
    }
  }, [isOpen])

  useEffect(() => {
    if (!shouldAnimate) {
      const timer = setTimeout(() => setShouldAnimate(true), 100)
      return () => clearTimeout(timer)
    }
  }, [shouldAnimate])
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
      {isLoading && mode !== 'slider' && (
        <div className={`w-full grid ${mode} gap-1 pb-20 `}>
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonPhotoComponent key={i} />
          ))}
        </div>
      )}
      {photos.length === 0 && !isLoading && (
        <NewPhotoForm>
          <AddPhotoIcon />
        </NewPhotoForm>
      )}
      {photos.length > 0 && !isLoading && mode !== 'slider' && (
        <div className={`w-full grid ${mode} gap-1 pb-20 `}>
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
        </div>
      )}
      {photos.length > 0 && !isLoading && mode === 'slider' &&(
        <ImageSlider photos={photos}/>
      )}
    </>
  )
}

export default PhotosRender
