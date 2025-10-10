import { useEffect } from 'react'
import {
  useLoaderData,
} from '@tanstack/react-router'
import type { InitialLoadData } from '@/types'
import { authStore } from '@/lib/userStore'
import CollectionsNav from '@/components/CollectionsNav'
import PhotosRender from '@/components/PhotosRender'

function Home() {
  const setCollections = authStore((state) => state.setCollections)
  const pickedCollection = authStore((state) => state.pickedCollection)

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
        <PhotosRender key={pickedCollection.id}/>
      </section>
    </>
  )
}

export default Home
