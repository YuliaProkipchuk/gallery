import type { RenderModes } from '@/types/types'
import type { ReactNode } from 'react'

export function Wrapper({
  children,
  mode,
}: {
  children: ReactNode
  mode: RenderModes
}) {
  return <div className={`w-full grid ${mode} gap-1 pb-20 `}>{children}</div>
}
