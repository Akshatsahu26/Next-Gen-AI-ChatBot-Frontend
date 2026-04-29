import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProtectedDashboard, logoutUser } from '../services/api'
import BalanceCard from '../components/BalanceCard'

function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => {
    const cachedUser = localStorage.getItem('bankseva_user')
    return cachedUser ? JSON.parse(cachedUser) : null
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await getProtectedDashboard()
        setUser(response.user)
        localStorage.setItem('bankseva_user', JSON.stringify(response.user))
      } catch (apiError) {
        setError(apiError?.response?.data?.message || 'Session expired. Please login again.')
        localStorage.removeItem('bankseva_token')
        localStorage.removeItem('bankseva_user')
        navigate('/', { replace: true })
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [navigate])

  const onLogout = async () => {
    try {
      await logoutUser()
    } catch {
      // Even if API fails, local logout should proceed for UX and safety.
    } finally {
      localStorage.removeItem('bankseva_token')
      localStorage.removeItem('bankseva_user')
      navigate('/', { replace: true })
    }
  }

  if (loading) {
    return <div className="p-8 text-center text-zinc-300">Loading secure workspace...</div>
  }

  return (
    <div className="min-h-screen px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900/80 px-5 py-4 shadow-[0_16px_50px_rgba(0,0,0,0.35)]">
          <h1 className="text-xl font-semibold tracking-tight text-white">BankSeva Dashboard</h1>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
          >
            Logout
          </button>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
            <p className="text-sm text-zinc-400">Welcome</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">{user?.name || 'User'}</h2>
            <p className="mt-1 text-sm text-zinc-400">{user?.email || user?.phone}</p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
            <BalanceCard balance={user?.balance || 0} initialHidden />
            <p className="mt-2 text-xs text-zinc-500">Account: {user?.accountNumber || '—'}</p>
          </div>
        </section>

        {error ? (
          <p className="mt-4 rounded-xl border border-rose-700/30 bg-rose-950/30 px-3 py-2 text-sm text-rose-300">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  )
}

export default Dashboard
