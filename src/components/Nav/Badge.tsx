import { GiPin } from "react-icons/gi"

type BadgeProps = {
  isSelected: boolean
  name: string
  pinned: boolean
  onClick: () => void
}
export function Badge({ isSelected, name, onClick, pinned }: BadgeProps) {
  return (
    <div
      className={` relative rounded-full ${isSelected ? 'bg-blue-200' : 'bg-white'} px-4 py-1 text-black cursor-pointer`}
      onClick={onClick}
    >
      {name}
      {pinned && (
        <span className="absolute rounded-full bg-white border border-black flex items-center justify-center -top-2 -right-1 p-[2px] cursor-pointer">
          <GiPin />
        </span>
      )}
    </div>
  )
}
