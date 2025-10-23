import { useNavigate } from '@tanstack/react-router'
import { useActionState, useState } from 'react'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { app } from '@/config/firebase'
import { authStore } from '@/lib/stores/userStore'
import { validateLogInData } from '@/utils/validation'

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
    const signInErrors: { email?: string; password?: string; gen?: string } = {}
    const { email, password } = authData
    if (!validateLogInData(email, password)) {
      signInErrors.gen = 'Invalid email or password.'
      return signInErrors
    }
    try {
      const res = await signInWithEmailAndPassword(auth, email, password)
      const user = res.user
      setUser(user)
    } catch (error) {
      if (error instanceof Error) {
        const errorMessage = error.message
        signInErrors.gen = errorMessage
      }
    }
    if (!Object.keys(signInErrors).length) {
      navigate({
        to: '/home',
        search: () => ({
          sort: '',
        }),
      })
    }
    return signInErrors
  }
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
      </div>
      {errors.gen && (
        <p className="text-sm text-left text-red-300">{errors.gen}</p>
      )}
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
