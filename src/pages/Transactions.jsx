import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Navbar from '../components/Navbar'
import TransactionsList from '../components/TransactionsList'
import { getProtectedDashboard, getTransactions, logoutUser } from '../services/api'
import { clearAuthSession, getStoredUser } from '../utils/authStorage'

const buildMonthlyStats = (transactions, locale) => {
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth()

  let income = 0
  let expense = 0

  transactions.forEach((tx) => {
    const dateValue = new Date(tx.date || tx.createdAt)
    if (Number.isNaN(dateValue.getTime())) return
    if (dateValue.getFullYear() !== currentYear || dateValue.getMonth() !== currentMonth) return

    if (tx.type === 'credit') {
      income += Number(tx.amount) || 0
    } else if (tx.type === 'debit') {
      expense += Number(tx.amount) || 0
    }
  })

  const savings = income - expense

  const format = (value) => `₹${Math.abs(value).toLocaleString(locale)}`

  return {
    income,
    expense,
    savings,
    formatted: {
      income: format(income),
      expense: format(expense),
      savings: format(savings),
    },
  }
}

function Transactions() {
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const [user, setUser] = useState(() => getStoredUser())
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const locale = i18n.resolvedLanguage === 'hi' ? 'hi-IN' : 'en-IN'

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getProtectedDashboard()
        setUser(response.user)
        if (localStorage.getItem('bankseva_token')) {
          localStorage.setItem('bankseva_user', JSON.stringify(response.user))
        } else {
          sessionStorage.setItem('bankseva_user', JSON.stringify(response.user))
        }

        const data = await getTransactions(response.user?.accountNumber)
        setTransactions(data || [])
      } catch (apiError) {
        setError(apiError?.response?.data?.message || 'Session expired. Please login again.')
        clearAuthSession()
        navigate('/', { replace: true })
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [navigate])

  const onLogout = async () => {
    try {
      await logoutUser()
    } catch {
      // ignore logout errors
    } finally {
      clearAuthSession()
      navigate('/', { replace: true })
    }
  }

  const stats = useMemo(() => buildMonthlyStats(transactions, locale), [transactions, locale])

  if (loading) {
    return <div className="p-8 text-center text-zinc-300">Loading transactions...</div>
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar userName={user?.name} onLogout={onLogout} />

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {error ? (
          <p className="mb-4 rounded-xl border border-rose-700/40 bg-rose-950/30 px-4 py-2 text-sm text-rose-300">
            {error}
          </p>
        ) : null}

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-white">All Transactions</h1>
            <p className="text-sm text-zinc-400">Track your credits and debits here.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
          >
            Back to Home
          </button>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
            <p className="text-sm text-zinc-400">Monthly Income</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-300">{stats.formatted.income}</p>
            <p className="mt-1 text-xs text-zinc-500">Credits in current month</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
            <p className="text-sm text-zinc-400">Monthly Expense</p>
            <p className="mt-2 text-2xl font-semibold text-rose-300">{stats.formatted.expense}</p>
            <p className="mt-1 text-xs text-zinc-500">Debits in current month</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
            <p className="text-sm text-zinc-400">Savings</p>
            <p className={`mt-2 text-2xl font-semibold ${stats.savings >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
              {stats.formatted.savings}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Income − Expense</p>
          </div>
        </section>

        <section className="mt-6">
          <TransactionsList title="All Transactions" transactions={transactions} />
        </section>
      </main>
    </div>
  )
}

export default Transactions
