import { useState } from 'react'
import { sendMoney } from '../services/api'

function SendMoney() {
  const [form, setForm] = useState({
    userId: 'user-001',
    amount: '',
    category: '',
    description: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState('')

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setToast('')

    try {
      await sendMoney({
        ...form,
        amount: Number(form.amount),
      })

      setToast('Money sent successfully ✅')
      setForm((prev) => ({ ...prev, amount: '', category: '', description: '' }))
      setTimeout(() => setToast(''), 2500)
    } catch (error) {
      setToast(error?.response?.data?.message || 'Failed to send money')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-white/70 bg-white/90 p-6 shadow-soft">
      <h1 className="text-2xl font-semibold text-slate-900">Send Money</h1>
      <p className="mt-1 text-sm text-slate-500">Quickly create a debit transaction.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="amount">
            Amount
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            required
            min="1"
            value={form.amount}
            onChange={onChange}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none ring-indigo-200 transition focus:ring"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="category">
            Category
          </label>
          <input
            id="category"
            name="category"
            required
            value={form.category}
            onChange={onChange}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none ring-indigo-200 transition focus:ring"
            placeholder="Food, Travel, Utilities..."
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows="3"
            value={form.description}
            onChange={onChange}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none ring-indigo-200 transition focus:ring"
            placeholder="Add note"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Sending...' : 'Send Money'}
        </button>

        {toast ? (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{toast}</p>
        ) : null}
      </form>
    </section>
  )
}

export default SendMoney
