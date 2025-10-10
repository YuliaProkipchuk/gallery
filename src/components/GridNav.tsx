import { useState } from 'react'
import { BsFillGrid3X3GapFill, BsFillGridFill } from 'react-icons/bs'
import { BiSort } from "react-icons/bi";
import { TfiLayoutSliderAlt } from 'react-icons/tfi'
import { getRouteApi, useNavigate } from '@tanstack/react-router';

const routeApi = getRouteApi('/home/')

function GridNav({ setMode }: { setMode: (val: string) => void }) {
  const [active, setActive] = useState(1);
    const search = routeApi.useSearch();
  function chooseMode(index: number, mode: string) {
    setActive(index)
    setMode(mode)
  }
  const navigate = useNavigate({from:'/home/'})
  return (
    <div className="flex gap-10 justify-end w-full px-5 py-10 text-2xl">
      <button
        className={`hover:cursor-pointer hover:text-blue-200`}
        onClick={() => navigate({
          search:()=>({sort:!search.sort?'desc':''})
        })}
      >
        <BiSort />
      </button>
      <button
        className={`hover:cursor-pointer hover:text-blue-200 ${active === 1 && 'text-blue-300'}`}
        onClick={() => chooseMode(1, 'grid-cols-5')}
      >
        <BsFillGrid3X3GapFill />
      </button>
      <button
        className={`hover:cursor-pointer hover:text-blue-200 ${active === 2 && 'text-blue-300'}`}
        onClick={() => chooseMode(2, 'grid-cols-3')}
      >
        <BsFillGridFill />
      </button>
      <button
        className={`hover:cursor-pointer hover:text-blue-200 ${active === 3 && 'text-blue-300'}`}
        onClick={() => chooseMode(3, 'slider')}
      >
        <TfiLayoutSliderAlt />
      </button>
    </div>
  )
}

export default GridNav
