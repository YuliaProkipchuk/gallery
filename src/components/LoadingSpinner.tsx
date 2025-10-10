import { motion } from 'motion/react'

function LoadingSpinner({ size }: { size: number }) {
  return (
    <motion.span
      className="spinner inline-block"
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
      animate={{
        rotate: 360,
      }}
      transition={{
        repeat: Infinity,
        duration: 1.5,
        ease: 'linear',
      }}
    ></motion.span>
  )
}

export default LoadingSpinner
