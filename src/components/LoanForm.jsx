import { useState } from 'react'

const initialForm = {
  fullName: '',
  income: '',
  employmentType: 'Salaried',
  amount: '',
  interest: '12',
  duration: '',
}

function LoanForm({ onApply, loading, result }) {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const payload = {
      fullName: form.fullName.trim(),
      income: Number(form.income),
      employmentType: form.employmentType,
      amount: Number(form.amount),
      interest: Number(form.interest),
      duration: Number(form.duration),
    }

    if (!payload.fullName || !payload.income || !payload.amount || !payload.duration) {
      setError('Please complete all required fields with valid numbers.')
      return
    }

    try {
      await onApply(payload)
    } catch (apiError) {
      setError(apiError?.response?.data?.message || 'Loan request failed, please try again.')
    }
  }

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
      <h2 className="text-lg font-semibold text-white">Loan Application</h2>
      <p className="mt-1 text-sm text-zinc-400">Fill details and get an instant decision.</p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div>
          <label htmlFor="loan-name" className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
            Full Name
          </label>
          <input
            id="loan-name"
            type="text"
            required
            value={form.fullName}
            onChange={(event) => handleChange('fullName', event.target.value)}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="loan-income" className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
              Monthly Income (₹)
            </label>
            <input
              id="loan-income"
              type="number"
              min="1"
              required
              value={form.income}
              onChange={(event) => handleChange('income', event.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring"
            />
          </div>

          <div>
            <label htmlFor="loan-employment" className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
              Employment Type
            </label>
            <select
              id="loan-employment"
              value={form.employmentType}
              onChange={(event) => handleChange('employmentType', event.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring"
            >
              <option value="Student">Student</option>
              <option value="Salaried">Salaried</option>
              <option value="Self-employed">Self-employed</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="loan-amount" className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
              Amount (₹)
            </label>
            <input
              id="loan-amount"
              type="number"
              min="1"
              required
              value={form.amount}
              onChange={(event) => handleChange('amount', event.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring"
            />
          </div>

          <div>
            <label htmlFor="loan-interest" className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
              Interest (%)
            </label>
            <input
              id="loan-interest"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.interest}
              onChange={(event) => handleChange('interest', event.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring"
            />
          </div>

          <div>
            <label htmlFor="loan-duration" className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
              Duration (Months)
            </label>
            <input
              id="loan-duration"
              type="number"
              min="1"
              required
              value={form.duration}
              onChange={(event) => handleChange('duration', event.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring"
            />
          </div>
        </div>

        {error ? (
          <p className="rounded-lg border border-rose-700/50 bg-rose-950/30 px-3 py-2 text-xs text-rose-300">{error}</p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Submitting...' : 'Apply for Loan'}
        </button>
      </form>

      {result ? (
        <div
          className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
            result.status === 'approved'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
          }`}
        >
          <p className="font-semibold">Decision: {result.status?.toUpperCase()}</p>
          <p className="mt-1">{result.reason}</p>
          {typeof result.suggestedAmount === 'number' && result.suggestedAmount > 0 ? (
            <p className="mt-1">Suggested eligible amount: ₹{result.suggestedAmount.toLocaleString('en-IN')}</p>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}

export default LoanForm
