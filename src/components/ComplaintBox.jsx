import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { createComplaint } from '../services/api'

function ComplaintBox({ userId = 'user-001', onSuccess, compact = false }) {
  const { t } = useTranslation()
  const [form, setForm] = useState({ title: '', description: '' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const submitComplaint = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const complaint = await createComplaint({ userId, ...form })
      setMessage(t('complaint.success', { ticketId: complaint.ticketId }))
      setForm({ title: '', description: '' })
      onSuccess?.(complaint)
    } catch (error) {
      setMessage(error?.response?.data?.message || t('complaint.failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submitComplaint} className={`rounded-xl border border-zinc-700 bg-zinc-900/80 p-4 ${compact ? '' : 'mt-4'}`}>
      <p className="mb-2 text-sm font-medium text-zinc-200">{t('complaint.title')}</p>
      <input
        required
        value={form.title}
        onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
        placeholder={t('complaint.titlePlaceholder')}
        className="mb-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
      />
      <textarea
        required
        rows="3"
        value={form.description}
        onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
        placeholder={t('complaint.descriptionPlaceholder')}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
      />
      <button
        type="submit"
        disabled={loading}
        className="mt-2 rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
      >
        {loading ? t('complaint.submitting') : t('complaint.submit')}
      </button>
      {message ? <p className="mt-2 text-xs text-zinc-300">{message}</p> : null}
    </form>
  )
}

export default ComplaintBox
