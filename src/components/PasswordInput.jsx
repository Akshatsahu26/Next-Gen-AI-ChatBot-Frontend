import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

function PasswordInput({ id, name, value, onChange, placeholder, autoComplete = 'current-password', label, maxLength }) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  return (
    <div>
      {label ? (
        <label htmlFor={id} className="mb-1 block text-sm font-medium text-zinc-300">
          {label}
        </label>
      ) : null}
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          maxLength={maxLength}
          className="w-full rounded-xl border border-zinc-700 bg-zinc-950/70 px-4 py-2.5 pr-11 text-zinc-100 placeholder:text-zinc-500 outline-none ring-emerald-500/40 transition focus:border-emerald-500 focus:ring"
          required
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-zinc-200"
          aria-label={visible ? t('password.hide') : t('password.show')}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}

export default PasswordInput
