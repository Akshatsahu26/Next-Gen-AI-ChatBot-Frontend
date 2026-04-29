import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import AccountCard from '../components/AccountCard'
import BalanceCard from '../components/BalanceCard'
import ComplaintBox from '../components/ComplaintBox'
import Navbar from '../components/Navbar'
import QuickActions from '../components/QuickActions'
import SendMoneyModal from '../components/SendMoneyModal'
import TransactionsList from '../components/TransactionsList'
import { getProtectedDashboard, getTransactions, logoutUser } from '../services/api'
import { clearAuthSession, getStoredUser } from '../utils/authStorage'

function Home() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [user, setUser] = useState(() => getStoredUser())
  const [loading, setLoading] = useState(false)
  const [transactionsLoading, setTransactionsLoading] = useState(false)
  const [error, setError] = useState('')
  const [transactions, setTransactions] = useState([])
  const [selectedFeature, setSelectedFeature] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    // Beginners note: we verify the token by calling a protected backend endpoint.
    const loadSecureUser = async () => {
      setLoading(true)
      try {
        const response = await getProtectedDashboard()
        setUser(response.user)
        if (localStorage.getItem('bankseva_token')) {
          localStorage.setItem('bankseva_user', JSON.stringify(response.user))
        } else {
          sessionStorage.setItem('bankseva_user', JSON.stringify(response.user))
        }
      } catch (apiError) {
        setError(apiError?.response?.data?.message || t('home.sessionExpired'))
        clearAuthSession()
        navigate('/', { replace: true })
      } finally {
        setLoading(false)
      }
    }

    loadSecureUser()
  }, [navigate, t])

  const loadTransactions = useCallback(async () => {
    try {
      setTransactionsLoading(true)
      const data = await getTransactions(user?.accountNumber)
      setTransactions(data.slice(0, 5))
    } catch (apiError) {
      setError(apiError?.response?.data?.message || t('home.failedTransactions'))
    } finally {
      setTransactionsLoading(false)
    }
  }, [t, user?.accountNumber])

  useEffect(() => {
    if (user?.accountNumber) {
      loadTransactions()
    }
  }, [loadTransactions, user?.accountNumber])

  const onLogout = async () => {
    try {
      await logoutUser()
    } catch {
      // Keep UX smooth even if backend logout fails.
    } finally {
      clearAuthSession()
      navigate('/', { replace: true })
    }
  }

  const onAction = (actionKey) => {
    const numberLocale = i18n.resolvedLanguage === 'hi' ? 'hi-IN' : 'en-IN'

    if (actionKey === 'checkBalance') {
      setToast(t('home.toastBalance', { value: Number(user?.balance || 0).toLocaleString(numberLocale) }))
      setTimeout(() => setToast(''), 2500)
      return
    }

    if (actionKey === 'viewTransactions') {
      loadTransactions()
      setSelectedFeature('transactions')
      setToast(t('home.toastTransactions'))
      setTimeout(() => setToast(''), 2200)
      return
    }

    if (actionKey === 'raiseComplaint') {
      setSelectedFeature('complaint')
      return
    }

    if (actionKey === 'sendMoney') {
      setSelectedFeature('sendMoney')
    }
  }

  if (loading) {
    return <div className="p-8 text-center text-zinc-300">{t('home.loadingSecure')}</div>
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar userName={user?.name} onLogout={onLogout} />

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {toast ? (
          <p className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
            {toast}
          </p>
        ) : null}

        {error ? (
          <p className="mb-4 rounded-xl border border-rose-700/40 bg-rose-950/30 px-4 py-2 text-sm text-rose-300">
            {error}
          </p>
        ) : null}

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AccountCard user={user} />
          </div>
          <BalanceCard balance={user?.balance || 0} />
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <QuickActions onAction={onAction} />

            <button
              type="button"
              onClick={() => navigate('/loan')}
              className="mt-4 w-full rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-2.5 text-sm font-semibold text-indigo-200 transition hover:bg-indigo-500/20"
            >
              Open Loan & Credit Center
            </button>

            {selectedFeature === 'complaint' ? (
              <ComplaintBox
                userId={user?._id || 'user-001'}
                onSuccess={() => {
                  setToast(t('home.complaintSuccess'))
                  setSelectedFeature(null)
                  setTimeout(() => setToast(''), 2400)
                }}
              />
            ) : null}
          </div>
          <div className="lg:col-span-2">
            {transactionsLoading ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-8 text-center text-zinc-400">
                {t('home.transactionsLoading')}
              </div>
            ) : (
              <TransactionsList
                transactions={transactions}
                showViewAll
                onViewAll={() => navigate('/transactions')}
              />
            )}
          </div>
        </div>

        <SendMoneyModal
          open={selectedFeature === 'sendMoney'}
          senderAccount={user?.accountNumber}
          onClose={() => setSelectedFeature(null)}
          onSuccess={(message, updatedBalance) => {
            setToast(message)
            setTimeout(() => setToast(''), 2500)
            if (typeof updatedBalance === 'number') {
              setUser((prev) => (prev ? { ...prev, balance: updatedBalance } : prev))
            }
            loadTransactions()
          }}
        />
      </main>
    </div>
  )
}

export default Home
