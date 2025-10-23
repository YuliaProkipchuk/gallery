export const getPosition = (
  photoIndex: number,
  currentIndex: number,
  len: number,
) => {
  const diff = (photoIndex - currentIndex + len) % len

  if (diff === 0) return 'center'
  if (diff === 1) return 'right1'
  if (diff === 2) return 'right'
  if (diff === len - 1) return 'left1'
  if (diff === len - 2) return 'left'

  return null
}
