export type Photo = {
  id: string
  url: string
  created_at: Date
}

export type InitialLoadData = {
  collectionsNames: Array<Collections>
}

export type Collections = {
  id: string
  name: string
  pinned: boolean
  created_at?: Date
  updated_at: Date
}

export type PickedCollection = Pick<Collections, 'id' | 'name'>

export enum RenderModes {
  FiveCols = 'grid-cols-5',
  ThreeCols = 'grid-cols-3',
  Slider = 'slider',
}

export type SignUpErrors = {
  username?: string
  email?: string
  password?: string
  gen?: string
}
