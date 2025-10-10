import React, {  useRef, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog'
import PhotoInputDialog from './PhotoInputDialog'
import type {KeyboardEvent} from 'react';

function NewPhotoForm({ children }: { children: React.ReactNode }) {
  const [openLinkInput, setOpenLinkInput] = useState(false)
  const [isInnerOpen, setIsInnerOpen] = useState(false)
  const [photo, setPhoto] = useState<File | null | string>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const linkRef = useRef<HTMLInputElement>(null)
  function choosePhoto() {
    fileRef.current?.click()
  }
  function photoPreview() {
    if (fileRef.current?.value) {
      const file = fileRef.current.files![0]
      

      setPhoto(file)
      setIsInnerOpen(true)
    }
  }
  function shareLink(e: KeyboardEvent<HTMLInputElement>) {
    const url = linkRef.current?.value;
    if (e.key === 'Enter' && url?.trim()) {
      e.preventDefault()
      setPhoto(url)
      setIsInnerOpen(true)
    }
  }
  return (
    <Dialog>
      <DialogTrigger className="m-auto text-center">{children}</DialogTrigger>
      <DialogContent className="bg-blur text-white w-[90%] sm:w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-center">New Photo</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 px-5">
          <button
            className="inline-block rounded border border-white hover:bg-white hover:text-black px-4 py-1 w-full cursor-pointer"
            onClick={choosePhoto}
          >
            Upload from device
          </button>
          <input
            type="file"
            className="hidden"
            accept="image/*"
            ref={fileRef}
            onChange={photoPreview}
          />
          <button
            className="inline-block rounded border border-white hover:bg-white hover:text-black px-4 py-1 w-full cursor-pointer"
            onClick={() => setOpenLinkInput((prev) => !prev)}
          >
            Share a link
          </button>
          {isInnerOpen && photo && (
            <PhotoInputDialog
              isOpened={isInnerOpen}
              setOpened={() => {
                setIsInnerOpen((prev) => !prev)
              }}
              photo={photo}
            />
          )}
          {openLinkInput && (
            <input
              type="text"
              ref={linkRef}
              autoFocus
              className="w-full focus:outline-0 border-b "
              placeholder="https://photo/photo.jpg"
              onBlur={() => setOpenLinkInput(false)}
              onKeyDown={(e)=>shareLink(e)}

            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default NewPhotoForm
