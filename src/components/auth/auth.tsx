import { useState } from 'react'
import SignIn from './SignIn'
import SignUp from './SignUp'

function Auth() {
  const [isRegistered, setIsRegistered] = useState(true)

  function onRegisterChange() {
    setIsRegistered((prev) => !prev)
  }

  return (
    <>
      {isRegistered && <title>Gallery | Login</title>}
      {!isRegistered && <title>Gallery | Register</title>}
      <main className="w-full px-4 min-h-screen flex items-center justify-center">
        <div className="w-full sm:w-[400px] m-auto min-h-[300px] bg-img rounded-xl border border-zinc-500 overflow-hidden shadow form-gradient">
          <div className="min-h-[300px] w-full rounded-xl bg-black/30 backdrop-blur-xl shadow-lg ring-1 ring-white/10">
            {isRegistered && (
              <SignIn
                isRegistered={isRegistered}
                onRegisterChange={onRegisterChange}
              />
            )}
            {!isRegistered && (
              <SignUp
                isRegistered={isRegistered}
                onRegisterChange={onRegisterChange}
              />
            )}
          </div>
        </div>
      </main>
    </>
  )
}

export default Auth
