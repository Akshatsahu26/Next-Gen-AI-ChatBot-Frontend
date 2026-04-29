import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import PasswordInput from '../components/PasswordInput'
import { loginUser } from '../services/api'
import { getToken, setAuthSession } from '../utils/authStorage'

function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Clean up any previously stored plain credentials from older implementation.
    localStorage.removeItem('bankseva_remembered_credentials')

    const existingToken = getToken()
    if (existingToken) {
      navigate('/home', { replace: true })
    }
  }, [navigate])

  const isValid = useMemo(() => {
    return form.identifier.trim().length > 0 && form.password.length >= 6
  }, [form])

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!isValid) {
      setError(t('login.invalid'))
      return
    }

    try {
      setLoading(true)
      const response = await loginUser(form)

      setAuthSession({
        token: response.token,
        user: response.user,
        rememberMe,
      })

      navigate('/home', { replace: true })
    } catch (apiError) {
      setError(apiError?.response?.data?.message || t('login.failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white">{t('common.appName')}</h1>
          <p className="mt-1 text-sm text-zinc-400">{t('login.subtitle')}</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="identifier" className="mb-1 block text-sm font-medium text-zinc-300">
              {t('login.identifier')}
            </label>
            <input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              value={form.identifier}
              onChange={onChange}
              placeholder={t('login.identifierPlaceholder')}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950/70 px-4 py-2.5 text-zinc-100 placeholder:text-zinc-500 outline-none ring-emerald-500/30 transition focus:border-emerald-500 focus:ring"
              required
            />
          </div>

          <PasswordInput
            id="password"
            name="password"
            label={t('login.password')}
            value={form.password}
            onChange={onChange}
            placeholder="••••••••"
          />

          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-4 w-4 rounded border-zinc-700 bg-zinc-950 text-emerald-500 focus:ring-emerald-500"
            />
            {t('login.rememberMe')}
          </label>

          {error ? (
            <div className="rounded-xl border border-rose-800/60 bg-rose-950/30 px-3 py-2 text-sm text-rose-300">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? t('login.signingIn') : t('login.submit')}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login
