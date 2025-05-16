import { useState } from 'react'
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
} from 'firebase/auth'
import { useNavigate } from '@tanstack/react-router'
import { collection, doc, setDoc } from 'firebase/firestore'
import { app, db } from '../../config/firebase'
import AuthForm from './auth-form'
import type { ChangeEvent, FormEvent } from 'react'

function Auth() {
  const auth = getAuth(app)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [isRegistered, setIsRegistered] = useState(true)
  const navigate = useNavigate()
  const signInFormData = [
    {
      label: 'Email',
      type: 'email',
      fieldData: email,
      onChange: (e: ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value)
      },
      labelStyles: 'mt-2',
      inputStyles: 'mt-2',
    },
    {
      label: 'Password',
      type: 'password',
      fieldData: password,
      onChange: (e: ChangeEvent<HTMLInputElement>) => {
        setPassword(e.target.value)
      },
      labelStyles: 'mt-2',
      inputStyles: 'mt-2',
    },
  ]

  const signUpFormData = [
    {
      label: 'Email',
      type: 'email',
      fieldData: email,
      onChange: (e: ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value)
      },
      labelStyles: 'mt-2',
      inputStyles: 'mt-2',
    },
    {
      label: 'Password',
      type: 'password',
      fieldData: password,
      onChange: (e: ChangeEvent<HTMLInputElement>) => {
        setPassword(e.target.value)
      },
      labelStyles: 'mt-2',
      inputStyles: 'mt-2',
    },
    {
      label: 'Username',
      type: 'text',
      fieldData: username,
      onChange: (e: ChangeEvent<HTMLInputElement>) => {
        setUsername(e.target.value)
      },
      labelStyles: 'mt-2',
      inputStyles: 'mt-2',
    },
  ]
  function onRegisterChange() {
    console.log(isRegistered)
    setIsRegistered((prev) => !prev)
    setEmail('')
    setUsername('')
    setPassword('')
  }
  async function handleSignIn() {
    const errors: { email?: string; password?: string; gen?: string } = {}

    if (!email.trim() || !email.includes('@')) {
      errors.email = 'Invalid email or password.'
    }
    if (!password.trim() || password.length < 4) {
      errors.password = 'Invalid email or password.'
    }
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      )
      const user = userCredential.user
      console.log('signed in successfully ', user)
    } catch (error) {
      if (error instanceof Error) {
        const errorMessage = error.message
        errors.gen = errorMessage
      }
    }
    if (!Object.keys(errors).length) {
      navigate({ to: '/home' })
    }
    return errors
  }
  async function handleSignUp() {
    const errors: {
      username?: string
      email?: string
      password?: string
      gen?: string
    } = {}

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

      await setDoc(doc(db, 'users', user.uid), { email, username, collections:[] })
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
    <main className="w-full px-4 min-h-screen">
      <div className="w-full sm:w-[400px] m-auto min-h-[300px] bg-img rounded-xl border border-zinc-500 overflow-hidden shadow form-gradient">
        <div className="min-h-[300px] w-full rounded-xl bg-white/10 backdrop-blur-xl shadow-lg ring-1 ring-white/10">
          {isRegistered && (
            <AuthForm
              title="Sign In"
              submitFn={handleSignIn}
              fields={signInFormData}
              isRegistered={isRegistered}
              onRegisterChange={() => onRegisterChange()}
            />
          )}
          {!isRegistered && (
            <AuthForm
              title="Sign Up"
              submitFn={handleSignUp}
              fields={signUpFormData}
              isRegistered={isRegistered}
              onRegisterChange={() => onRegisterChange()}
            />
          )}
        </div>
      </div>
    </main>
  )
}

export default Auth
