import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { Photo } from '@/types'

type ImageSliderProps = {
  photos: Array<Photo>
}

export const ImageSlider = ({ photos }: ImageSliderProps) => {
  const [positionIndexes, setPositionIndexes] = useState<Array<number>>([])
  const [isStopped, setIsStopped] = useState(false)
  const timer = useRef(0)
  // Ініціалізація позицій при завантаженні
  useEffect(() => {
    if (photos.length > 0) {
      setPositionIndexes(photos.map((_, index) => index % 5))
    }
  }, [photos.length])

  const handleNext = () => {
    setPositionIndexes((prevIndexes) => {
      return prevIndexes.map((prevIndex) => (prevIndex + 1) % 5)
    })
  }

  const handleBack = () => {
    setPositionIndexes((prevIndexes) => {
      return prevIndexes.map((prevIndex) => (prevIndex + 4) % 5)
    })
  }

  const handleMouseEnter = (position: string) => {
    if (position === 'center') {
      setIsStopped(true)
    }
  }
  const handleMouseLeave = (position: string) => {
    if (position === 'center') {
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
    } else {
      timer.current = window.setInterval(() => {
        console.log('tick')
        handleNext()
      }, 1500)
      return () => window.clearInterval(timer.current)
    }
  }, [isStopped])
  const positions = ['center', 'left1', 'left', 'right', 'right1']

  const imageVariants = {
    center: {
      x: '0%',
      scale: 1,
      zIndex: 5,
      opacity: 1,
      filter: 'brightness(1)',
    },
    left1: {
      x: '-45%',
      scale: 0.75,
      zIndex: 4,
      opacity: 0.7,
      filter: 'brightness(0.7)',
    },
    left: {
      x: '-75%',
      scale: 0.6,
      zIndex: 3,
      opacity: 0.5,
      filter: 'brightness(0.5)',
    },
    right: {
      x: '75%',
      scale: 0.6,
      zIndex: 3,
      opacity: 0.5,
      filter: 'brightness(0.5)',
    },
    right1: {
      x: '45%',
      scale: 0.75,
      zIndex: 4,
      opacity: 0.7,
      filter: 'brightness(0.7)',
    },
  }

  return (
    <div className="w-[90%] mx-auto flex items-center flex-col justify-center h-screen my-5">
      {/* Контейнер з overflow-hidden для запобігання горизонтального скролу */}
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        {photos.map((photo, index) => (
          <motion.img
            key={photo.id}
            src={photo.url}
            alt={`Photo ${index + 1}`}
            className="absolute w-full aspect-square object-cover cursor-pointer"
            initial="center"
            animate={positions[positionIndexes[index]]}
            variants={imageVariants}
            transition={{
              duration: 0.6,
              ease: [0.32, 0.72, 0, 1],
            }}
            style={{
              width: '50%',
            }}
            onMouseEnter={() =>
              handleMouseEnter(positions[positionIndexes[index]])
            }
            onMouseLeave={() =>
              handleMouseLeave(positions[positionIndexes[index]])
            }
          />
        ))}
      </div>
    </div>
  )
}
