import { useState } from 'react'

const initialForm = {
  amount: '',
  interest: '12',
  duration: '',
}

function EMICalculator({ onCalculate, result, loading }) {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const payload = {
      amount: Number(form.amount),
      interest: Number(form.interest),
      duration: Number(form.duration),
    }

    if (!payload.amount || !payload.duration || payload.interest < 0) {
      setError('Please enter valid amount, interest, and duration.')
      return
    }

    try {
      await onCalculate(payload)
    } catch (apiError) {
      setError(apiError?.response?.data?.message || 'Unable to calculate EMI right now.')
    }
  }

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
      <h2 className="text-lg font-semibold text-white">EMI Calculator</h2>
      <p className="mt-1 text-sm text-zinc-400">Estimate your monthly EMI before applying.</p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div>
          <label htmlFor="emi-amount" className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
            Loan Amount (₹)
          </label>
          <input
            id="emi-amount"
            type="number"
            min="1"
            required
            value={form.amount}
            onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="emi-interest" className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
              Interest (%)
            </label>
            <input
              id="emi-interest"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.interest}
              onChange={(event) => setForm((prev) => ({ ...prev, interest: event.target.value }))}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring"
            />
          </div>
          <div>
            <label htmlFor="emi-duration" className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-400">
              Duration (Months)
            </label>
            <input
              id="emi-duration"
              type="number"
              min="1"
              required
              value={form.duration}
              onChange={(event) => setForm((prev) => ({ ...prev, duration: event.target.value }))}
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
          className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Calculating...' : 'Calculate EMI'}
        </button>
      </form>

      {result ? (
        <div className="mt-4 grid gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4 sm:grid-cols-3">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-zinc-500">Monthly EMI</p>
            <p className="mt-1 text-lg font-semibold text-white">₹{result.emi.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-zinc-500">Total Interest</p>
            <p className="mt-1 text-lg font-semibold text-amber-300">₹{result.totalInterest.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-zinc-500">Total Payment</p>
            <p className="mt-1 text-lg font-semibold text-emerald-300">₹{result.totalPayment.toLocaleString('en-IN')}</p>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default EMICalculator
