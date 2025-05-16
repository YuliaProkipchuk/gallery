import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { auth, db } from '@/config/firebase'
import { userStore } from '@/lib/store';

function Home() {
  const user = userStore(state=>state.user);
  const [isAddBtnClicked, setIsAddBtnClicked] = useState(false)
  const [collectionName, setCollectionName] = useState('')
  const handleAddCollection = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
        if(collectionName.trim()){
            const id = auth.currentUser?.uid;
            if(id){
                const docRef = doc(db, 'users', id);
                const data = await getDoc(docRef);
                console.log(data.data())
                if(!data.data()?.collectionName){
                    await updateDoc(docRef, {
                        [collectionName]:[]
                    })
                }
            }
            
        }
    } catch (error) {
        console.log(error);
    } finally{
        setCollectionName('');
    }
  }
  return (
    <div className="text-white">
      <h1 className="text-2xl font-medium sm:text-[3rem]">
        Collections
        <span
          className="cursor-pointer inline-block ml-4"
          onClick={() => setIsAddBtnClicked((prev) => !prev)}
        >
          +
        </span>
      </h1>
      {isAddBtnClicked && (
        <form className="w-full py-5" onSubmit={handleAddCollection}>
          <input
            type="text"
            className="w-full outline-0 focus:outline-0 border-b border-white focus:border-b-2 pl-3"
            placeholder="ex. travel"
            value={collectionName}
            onChange={(e)=>setCollectionName(e.target.value)}
          />
        </form>
      )}
      <div>
        {user?.collections && <div></div>}
      </div>
    </div>
  )
}

export default Home
