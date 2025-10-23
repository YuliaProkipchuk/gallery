import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { imageVariants } from './data/imageVariants'
import type { Photo } from '@/types/types'
import { getPosition } from '@/utils/getPosition'

type ImageSliderProps = {
  photos: Array<Photo>
}

export const ImageSlider = ({ photos }: ImageSliderProps) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isStopped, setIsStopped] = useState(false)
  const timer = useRef(0)

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % photos.length)
  }

  const handleBack = () => {
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length)
  }

  const handleMouseEnter = (isCenter: boolean) => {
    if (isCenter) {
      setIsStopped(true)
    }
  }

  const handleMouseLeave = (isCenter: boolean) => {
    if (isCenter) {
      setIsStopped(false)
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handleBack()
      if (e.key === 'ArrowRight') handleNext()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (isStopped) {
      window.clearInterval(timer.current)
      return
    }

    timer.current = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % photos.length)
    }, 1500)

    return () => window.clearInterval(timer.current)
  }, [isStopped, photos.length])

  return (
    <div className="w-[90%] mx-auto flex items-center flex-col justify-center h-screen my-5">
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        {photos.map((photo, index) => {
          const position = getPosition(index, currentIndex, photos.length)
          const isCenter = position === 'center'

          if (!position) return null

          return (
            <motion.img
              key={photo.id}
              src={photo.url}
              alt={`Photo ${index + 1}`}
              className="absolute w-full aspect-square object-cover cursor-pointer"
              animate={position}
              variants={imageVariants}
              transition={{
                duration: 0.6,
                ease: [0.32, 0.72, 0, 1],
              }}
              style={{
                width: '50%',
              }}
              onMouseEnter={() => handleMouseEnter(isCenter)}
              onMouseLeave={() => handleMouseLeave(isCenter)}
            />
          )
        })}
      </div>
    </div>
  )
}
