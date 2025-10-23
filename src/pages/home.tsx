import { useEffect } from 'react'
import { useLoaderData } from '@tanstack/react-router'
import type { InitialLoadData } from '@/types/types'
import CollectionsNav from '@/components/Nav/CollectionsNav'
import PhotosRender from '@/components/PhotosRender/PhotosRender'
import { useGalleryStore } from '@/lib/stores/galleryStore'

function Home() {
  const { setCollections, pickedCollection } = useGalleryStore((state) => state)

  const data: InitialLoadData = useLoaderData({
    from: '/home/',
    structuralSharing: false,
  })
  useEffect(() => {
    const userCollections = [...data.collectionsNames]
    setCollections(userCollections)
  }, [data])

  return (
    <>
      <title>Gallery | Home</title>
      <CollectionsNav />
      <section className="w-full flex flex-col items-center justify-center">
        <PhotosRender key={pickedCollection.id} />
      </section>
    </>
  )
}

export default Home
