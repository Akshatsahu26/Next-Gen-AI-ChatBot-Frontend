import { Loader2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PasswordInput from './PasswordInput'
import { generateTransferOtp, sendBankTransfer } from '../services/api'

function SendMoneyModal({ open, onClose, onSuccess, senderAccount }) {
  const { t, i18n } = useTranslation()
  const [form, setForm] = useState({ receiverAccount: '', amount: '', pin: '', otp: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [otpLoading, setOtpLoading] = useState(false)
  const [otpGenerated, setOtpGenerated] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const accountValid = /^\d{8,12}$/.test(form.receiverAccount)
  const amountValid = Number(form.amount) > 0
  const pinValid = /^\d{4}$/.test(form.pin)
  const otpValid = /^\d{6}$/.test(form.otp)

  const isValid = useMemo(
    () => accountValid && amountValid && pinValid && otpValid,
    [accountValid, amountValid, pinValid, otpValid]
  )

  const resetState = () => {
    setForm({ receiverAccount: '', amount: '', pin: '', otp: '' })
    setOtpGenerated(false)
    setLoading(false)
    setOtpLoading(false)
    setError('')
    setSuccessMessage('')
  }

  useEffect(() => {
    if (!open) {
      resetState()
    }
  }, [open])

  if (!open) return null

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => {
      const next = { ...prev, [name]: value }

      if (name === 'receiverAccount' || name === 'amount') {
        next.otp = ''
      }

      return next
    })

    if (name === 'receiverAccount' || name === 'amount') {
      setOtpGenerated(false)
    }
  }

  const handleGenerateOtp = async () => {
    setError('')
    setSuccessMessage('')

    if (!senderAccount || !accountValid || !amountValid) {
      setError(t('sendMoney.invalidBeforeOtp'))
      return
    }

    try {
      setOtpLoading(true)
      const otpResponse = await generateTransferOtp({
        senderAccount,
        receiverAccount: form.receiverAccount,
        amount: Number(form.amount),
      })

      const otpValue = otpResponse?.otp || otpResponse?.data?.otp
      if (!otpValue) {
        setError(t('sendMoney.otpMissing'))
        return
      }

      setOtpGenerated(true)
      setSuccessMessage(t('sendMoney.otpGenerated', { otp: otpValue }))
      window.alert(t('sendMoney.otpAlert', { otp: otpValue }))
    } catch (apiError) {
      setError(apiError?.response?.data?.message || t('sendMoney.otpFailed'))
    } finally {
      setOtpLoading(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!isValid) {
      setError(t('sendMoney.invalidSubmit'))
      return
    }

    if (!otpGenerated) {
      setError(t('sendMoney.generateFirst'))
      return
    }

    try {
      setLoading(true)
      const response = await sendBankTransfer({
        senderAccount,
        receiverAccount: form.receiverAccount,
        amount: Number(form.amount),
        pin: form.pin,
        otp: form.otp,
      })

  const numberLocale = i18n.resolvedLanguage === 'hi' ? 'hi-IN' : 'en-IN'
  const msg = t('sendMoney.success', { amount: Number(form.amount).toLocaleString(numberLocale) })
      setSuccessMessage(msg)
      onSuccess?.(msg, response.balance)

      setTimeout(() => {
        resetState()
        onClose?.()
      }, 900)
    } catch (apiError) {
      setError(apiError?.response?.data?.message || t('sendMoney.failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 px-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-900/95 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">{t('sendMoney.title')}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 transition hover:border-zinc-500"
          >
            {t('common.close')}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="receiverAccount" className="mb-1 block text-sm font-medium text-zinc-300">
              {t('sendMoney.receiverAccount')}
            </label>
            <input
              id="receiverAccount"
              name="receiverAccount"
              value={form.receiverAccount}
              onChange={handleChange}
              inputMode="numeric"
              placeholder={t('sendMoney.receiverPlaceholder')}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950/70 px-4 py-2.5 text-zinc-100 placeholder:text-zinc-500 outline-none ring-emerald-500/40 transition focus:border-emerald-500 focus:ring"
              required
            />
          </div>

          <div>
            <label htmlFor="amount" className="mb-1 block text-sm font-medium text-zinc-300">
              {t('sendMoney.amount')}
            </label>
            <input
              id="amount"
              name="amount"
              type="number"
              min="1"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              placeholder={t('sendMoney.amountPlaceholder')}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950/70 px-4 py-2.5 text-zinc-100 placeholder:text-zinc-500 outline-none ring-emerald-500/40 transition focus:border-emerald-500 focus:ring"
              required
            />
          </div>

          <PasswordInput
            id="pin"
            name="pin"
            label={t('sendMoney.pin')}
            value={form.pin}
            onChange={handleChange}
            placeholder="••••"
            autoComplete="one-time-code"
            maxLength={4}
          />

          {otpGenerated ? (
            <div>
              <label htmlFor="otp" className="mb-1 block text-sm font-medium text-zinc-300">
                {t('sendMoney.otp')}
              </label>
              <input
                id="otp"
                name="otp"
                value={form.otp}
                onChange={handleChange}
                inputMode="numeric"
                maxLength={6}
                placeholder={t('sendMoney.otpPlaceholder')}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950/70 px-4 py-2.5 text-zinc-100 placeholder:text-zinc-500 outline-none ring-emerald-500/40 transition focus:border-emerald-500 focus:ring"
                required
              />
            </div>
          ) : null}

          {error ? (
            <p className="rounded-lg border border-rose-700/50 bg-rose-950/30 px-3 py-2 text-xs text-rose-300">{error}</p>
          ) : null}

          {successMessage ? (
            <p className="rounded-lg border border-emerald-600/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300 animate-pulse">
              {successMessage}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={otpLoading || loading || !accountValid || !amountValid || !senderAccount}
              onClick={handleGenerateOtp}
              className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-300 transition hover:scale-[1.01] hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {otpLoading ? t('sendMoney.generating') : t('sendMoney.generateOtp')}
            </button>
            <button
              type="submit"
              disabled={loading || !otpGenerated || !otpValid}
              className="flex-1 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:scale-[1.01] hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <span className="inline-flex items-center gap-1">
                  <Loader2 className="h-4 w-4 animate-spin" /> {t('common.processing')}
                </span>
              ) : (
                t('sendMoney.submit')
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm text-zinc-300 transition hover:border-zinc-500"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SendMoneyModal
