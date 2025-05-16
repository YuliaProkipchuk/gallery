import { useActionState } from 'react'
import {getAuth} from 'firebase/auth';
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import type { ChangeEvent, FormEvent } from 'react'
import { app } from '@/config/firebase';

type FormField = {
  label: string
  type: string
  fieldData: string
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
  labelStyles: string
  inputStyles?: string
}
type FormProps = {
  title: string
  submitFn: () => Promise<{ [key: string]: string | undefined }>
  fields: Array<FormField>
  isRegistered: boolean
  onRegisterChange: () => void
}
function AuthForm({
  title,
  submitFn,
  fields,
  isRegistered,
  onRegisterChange,
}: FormProps) {
  const [errors, formAction, isPending] = useActionState(submitFn, {})
//   console.log(errors)
  return (
    <form
      action={formAction}
      className="text-white w-full py-4 px-6 space-y-4 text-center"
    >
      <h2 className="text-center font-medium text-[1.3rem]">{title}</h2>
      {fields.map((field) => (
        <div key={field.label}>
          <Label
            htmlFor={field.label.toLowerCase()}
            className={`${field.labelStyles}`}
          >
            {field.label}
          </Label>
          <Input
            type={field.type}
            placeholder={field.label}
            id={field.label.toLowerCase()}
            className={`${field.inputStyles}`}
            value={field.fieldData}
            onChange={field.onChange}
            required
          />
          {errors[field.label.toLowerCase()] && (
            <p className="text-sm text-left text-red-300">
              {errors[field.label.toLowerCase()]}
            </p>
          )}
        </div>
      ))}
      <p onClick={onRegisterChange} className="text-sm text-zinc-400 cursor-pointer hover:text-white">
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

export default AuthForm
