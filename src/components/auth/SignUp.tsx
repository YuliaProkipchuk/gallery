import { useNavigate } from '@tanstack/react-router'
import { useActionState, useState } from 'react'
import { createUserWithEmailAndPassword, getAuth } from 'firebase/auth'
import { doc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { app, db } from '@/config/firebase'
import { authStore } from '@/lib/userStore'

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
    const errors: {
      username?: string
      email?: string
      password?: string
      gen?: string
    } = {}
    const { email, password, username } = authData
    if (!email.trim() || !email.includes('@')) {
      errors.email = 'Email must contain @.'
    }
    if (!password.trim() || password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.'
    }
    if (!username.trim() || username.length < 4) {
      errors.username = 'Username must be at least 4 characters long.'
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
        errors.gen = errorMessage
      }
    }

    if (!Object.keys(errors).length) {
      navigate({ to: '/home' })
    }
    console.log(errors)
    return errors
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
