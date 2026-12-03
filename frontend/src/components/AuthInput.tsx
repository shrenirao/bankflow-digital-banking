import type {
  InputHTMLAttributes,
  ReactNode,
} from 'react'
import Icon, { type IconName } from './Icon'

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  icon: IconName
  trailing?: ReactNode
}

function AuthInput({ id, label, icon, trailing, ...inputProps }: AuthInputProps) {
  return (
    <div className="auth-field">
      <label className="auth-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="auth-field__control">
        <Icon name={icon} size={17} />
        <input id={id} {...inputProps} />
        {trailing}
      </div>
    </div>
  )
}

export default AuthInput
