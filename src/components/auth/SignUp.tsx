import { useNavigate } from '@tanstack/react-router'
import { useActionState, useState } from 'react'
import { createUserWithEmailAndPassword, getAuth } from 'firebase/auth'
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import type { SignUpErrors } from '@/types/types'
import { app, db } from '@/config/firebase'
import { authStore } from '@/lib/stores/userStore'
import { validateSignUpData } from '@/utils/validation'

type FormProps = {
  isRegistered: boolean
  onRegisterChange: () => void
}
function SignUp({ isRegistered, onRegisterChange }: FormProps) {
  const auth = getAuth(app)

  const navigate = useNavigate()
  const setUser = authStore((state) => state.setUser)

  const [errors, formAction, isPending] = useActionState(handleSignUp, {})
  const [authData, setAuthData] = useState({
    email: '',
    password: '',
    username: '',
  })

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setAuthData((data) => ({
      ...data,
      [event.target.id]: event.target.value,
    }))
  }

  function switchToRegister() {
    onRegisterChange()
    setAuthData({ email: '', password: '', username: '' })
  }

  async function handleSignUp() {
    const signUpErrors: SignUpErrors = {}
    const { email, password, username } = authData
    validateSignUpData(email, password, username, signUpErrors);
     if (Object.keys(signUpErrors).length) {
      return signUpErrors;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      )
      const user = userCredential.user
      setUser(user)
      const batch = writeBatch(db)

      const userRef = doc(db, 'users', user.uid)
      batch.set(userRef, {
        email,
        username,
        createdAt: new Date(),
      })

      const favoritesRef = doc(
        db,
        'users',
        user.uid,
        'collections',
        'Favorites',
      )
      batch.set(favoritesRef, {
        name: 'Favorites',
        created_at: serverTimestamp(),
        updated_at: serverTimestamp(),
        pinned: true,
      })

      const allRef = doc(db, 'users', user.uid, 'collections', 'All')
      batch.set(allRef, {
        name: 'All',
        created_at: serverTimestamp(),
        updated_at: serverTimestamp(),
        pinned: true,
      })

      await batch.commit()
    } catch (error) {
      if (error instanceof Error) {
        const errorMessage = error.message
        signUpErrors.gen = errorMessage
      }
    }

    if (!Object.keys(signUpErrors).length) {
      navigate({
        to: '/home',
        search: () => ({
          sort: '',
        }),
      })
    }
    console.log(signUpErrors)
    return signUpErrors
  }
  return (
    <form
      action={formAction}
      className="text-white w-full py-4 px-6 space-y-4 text-center"
    >
      <h2 className="text-center font-medium text-[1.3rem]">Sign In</h2>
      <div>
        <Label htmlFor="email" className={`mt-2`}>
          Username
        </Label>
        <Input
          type="text"
          placeholder="John"
          id="username"
          className={`mt-2 placeholder:text-white/70`}
          value={authData.username}
          onChange={handleChange}
          required
        />
        {errors.username && (
          <p className="text-sm text-left text-red-300">{errors.username}</p>
        )}
      </div>
      <div>
        <Label htmlFor="email" className={`mt-2`}>
          Email
        </Label>
        <Input
          type="email"
          placeholder="example@gmail.com"
          id="email"
          className={`mt-2 placeholder:text-white/70`}
          value={authData.email}
          onChange={handleChange}
          required
        />
        {errors.email && (
          <p className="text-sm text-left text-red-300">{errors.email}</p>
        )}
      </div>
      <div>
        <Label htmlFor="email" className={`mt-2`}>
          Password
        </Label>
        <Input
          type="password"
          id="password"
          className={`mt-2 placeholder:text-white/70`}
          value={authData.password}
          onChange={handleChange}
          required
        />
        {errors.password && (
          <p className="text-sm text-left text-red-300">{errors.password}</p>
        )}
      </div>
      <p
        onClick={switchToRegister}
        className="text-sm text-zinc-400 cursor-pointer hover:text-white"
      >
        {isRegistered
          ? "Don't have an account yet? Sign up"
          : 'Have already an account? Sign in'}
      </p>
      <button className="rounded py-1 px-4 bg-white text-black cursor-pointer disabled:bg-indigo-400 hover:bg-indigo-900">
        {isPending ? 'Loading...' : 'Continue'}
      </button>
    </form>
  )
}

export default SignUp
