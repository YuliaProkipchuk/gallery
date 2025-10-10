import { useNavigate } from '@tanstack/react-router'
import { useActionState, useState } from 'react'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { app } from '@/config/firebase'
import { authStore } from '@/lib/userStore'

type FormProps = {
  isRegistered: boolean
  onRegisterChange: () => void
}
function SignIn({ isRegistered, onRegisterChange }: FormProps) {
  const navigate = useNavigate()
    const setUser = authStore((state) => state.setUser)
  const auth = getAuth(app)
  
  const [errors, formAction, isPending] = useActionState(handleSignIn, {})
  const [authData, setAuthData] = useState({
    email: '',
    password: '',
  })

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setAuthData((data) => ({
      ...data,
      [event.target.id]: event.target.value,
    }))
  }

  function switchToRegister() {
    onRegisterChange()
    setAuthData({ email: '', password: '' })
  }
  async function handleSignIn() {
    const errors: { email?: string; password?: string; gen?: string } = {}
    const { email, password } = authData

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
    //   setUser(user)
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
  //   console.log(errors)
  return (
    <form
      action={formAction}
      className="text-white w-full py-4 px-6 space-y-4 text-center"
    >
      <h2 className="text-center font-medium text-[1.3rem]">Sign In</h2>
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

export default SignIn
