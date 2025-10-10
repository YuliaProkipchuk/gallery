export type Photo = {
  id: string
  url: string
  created_at: Date
}

export type InitialLoadData = {
  collectionsNames: Array<Collections>
  // photos: Array<Photo>
}

export type Collections = {
  id: string
  name: string
  pinned: boolean
  created_at?: Date
  updated_at: Date
}

export type PickedCollection = Pick<Collections, 'id' | 'name'>
