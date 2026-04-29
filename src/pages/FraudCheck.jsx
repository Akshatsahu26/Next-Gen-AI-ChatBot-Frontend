import { useState } from 'react'
import { fraudCheck } from '../services/api'

function FraudCheck() {
  const [message, setMessage] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    try {
      const data = await fraudCheck({ message })
      setResult(data)
    } catch (error) {
      setResult({
        riskLevel: 'N/A',
        riskScore: 0,
        explanation: error?.response?.data?.message || 'Unable to analyze message',
      })
    } finally {
      setLoading(false)
    }
  }

  const riskColor = {
    High: 'text-rose-600',
    Medium: 'text-amber-500',
    Low: 'text-emerald-600',
  }

  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-white/70 bg-white/90 p-6 shadow-soft">
      <h1 className="text-2xl font-semibold text-slate-900">Fraud Check</h1>
      <p className="mt-1 text-sm text-slate-500">Paste suspicious SMS/email text to assess risk.</p>

      <form className="mt-5 space-y-4" onSubmit={onSubmit}>
        <textarea
          rows="5"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none ring-indigo-200 transition focus:ring"
          placeholder="Example: Urgent! Your account is blocked. Click link and verify OTP"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? 'Analyzing...' : 'Analyze'}
        </button>
      </form>

      {result ? (
        <div className="mt-6 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
          <div>
            <p className="text-xs uppercase text-slate-500">Risk Level</p>
            <p className={`text-lg font-semibold ${riskColor[result.riskLevel] || 'text-slate-800'}`}>
              {result.riskLevel}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase text-slate-500">Risk Score</p>
            <p className="text-lg font-semibold text-slate-900">{result.riskScore}%</p>
          </div>
          <div className="sm:col-span-3">
            <p className="text-xs uppercase text-slate-500">Explanation</p>
            <p className="text-sm text-slate-700">{result.explanation}</p>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default FraudCheck
