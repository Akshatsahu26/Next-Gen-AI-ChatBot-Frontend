
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EMICalculator from '../components/EMICalculator'
import LoanForm from '../components/LoanForm'
import Navbar from '../components/Navbar'
import {
  applyLoan,
  calculateLoan,
  getProtectedDashboard,
  getUserLoans,
  logoutUser,
} from '../services/api'
import { clearAuthSession, getStoredUser } from '../utils/authStorage'

const offers = [
  {
    title: 'Low Interest Offer',
    description: 'Get rates as low as 10.5% for strong eligibility profiles.',
  },
  {
    title: 'Flexible Tenure',
    description: 'Choose repayment duration from 6 to 120 months.',
  },
  {
    title: 'Fast Approval',
    description: 'Loan decision appears instantly after submission.',
  },
]

function Loan() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => getStoredUser())
  const [loadingUser, setLoadingUser] = useState(false)
  const [applying, setApplying] = useState(false)
  const [calculating, setCalculating] = useState(false)
  const [loansLoading, setLoansLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [calcResult, setCalcResult] = useState(null)
  const [applicationResult, setApplicationResult] = useState(null)
  const [loans, setLoans] = useState([])

  useEffect(() => {
    const loadUser = async () => {
      setLoadingUser(true)
      try {
        const response = await getProtectedDashboard()
        setUser(response.user)
        if (localStorage.getItem('bankseva_token')) {
          localStorage.setItem('bankseva_user', JSON.stringify(response.user))
        } else {
          sessionStorage.setItem('bankseva_user', JSON.stringify(response.user))
        }
      } catch (error) {
        setApiError(error?.response?.data?.message || 'Session expired. Please login again.')
        clearAuthSession()
        navigate('/', { replace: true })
      } finally {
        setLoadingUser(false)
      }
    }

    loadUser()
  }, [navigate])

  useEffect(() => {
    if (!user?._id) return

    const loadLoans = async () => {
      setLoansLoading(true)
      try {
        const data = await getUserLoans(user._id)
        setLoans(data)
      } catch (error) {
        setApiError(error?.response?.data?.message || 'Unable to load loan history.')
      } finally {
        setLoansLoading(false)
      }
    }

    loadLoans()

    window.addEventListener('loan_updated', loadLoans)
    return () => window.removeEventListener('loan_updated', loadLoans)
  }, [user?._id])
  
  const handleLogout = async () => {
    try {
      await logoutUser()
    } catch {
      // Ignore logout API failure and clear local session.
    } finally {
      clearAuthSession()
      navigate('/', { replace: true })
    }
  }

  const handleCalculate = async (payload) => {
    setCalculating(true)
    setApiError('')
    try {
      const data = await calculateLoan(payload)
      setCalcResult(data)
      return data
    } finally {
      setCalculating(false)
    }
  }

  const handleApply = async (payload) => {
    setApplying(true)
    setApiError('')
    try {
      const data = await applyLoan(payload)
      setApplicationResult(data)
      if (data?.loan) {
        setLoans((prev) => [data.loan, ...prev])
      }
      return data
    } finally {
      setApplying(false)
    }
  }

  const loanStats = useMemo(() => {
    const approved = loans.filter((loan) => loan.status === 'approved').length
    const rejected = loans.filter((loan) => loan.status === 'rejected').length
    const totalRequested = loans.reduce((sum, loan) => sum + Number(loan.amount || 0), 0)

    return {
      approved,
      rejected,
      totalRequested,
    }
  }, [loans])

  if (loadingUser) {
    return <div className="p-8 text-center text-zinc-300">Loading secure profile...</div>
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar userName={user?.name} onLogout={handleLogout} />

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">Loan & Credit Center</h1>
            <p className="mt-1 text-sm text-zinc-400">Manage eligibility, EMI planning, and your application status in one place.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-emerald-500/40 hover:text-emerald-300"
          >
            Back to Home
          </button>
        </div>

        {apiError ? (
          <p className="mb-4 rounded-xl border border-rose-700/40 bg-rose-950/30 px-4 py-2 text-sm text-rose-300">
            {apiError}
          </p>
        ) : null}

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Approved Loans</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-300">{loanStats.approved}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Rejected Loans</p>
            <p className="mt-1 text-2xl font-semibold text-amber-300">{loanStats.rejected}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Total Requested</p>
            <p className="mt-1 text-2xl font-semibold text-indigo-300">₹{loanStats.totalRequested.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <LoanForm onApply={handleApply} loading={applying} result={applicationResult?.eligibility} />
          <EMICalculator onCalculate={handleCalculate} result={calcResult} loading={calculating} />
        </div>

        {applicationResult ? (
          <section className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
            <h2 className="text-lg font-semibold text-white">Latest Decision Summary</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <p className="text-[11px] uppercase tracking-wide text-zinc-500">Status</p>
                <p className="mt-1 text-sm font-semibold text-white">{applicationResult.eligibility?.status?.toUpperCase()}</p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <p className="text-[11px] uppercase tracking-wide text-zinc-500">Credit Score</p>
                <p className="mt-1 text-sm font-semibold text-emerald-300">
                  {applicationResult.creditScore?.score} ({applicationResult.creditScore?.band})
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <p className="text-[11px] uppercase tracking-wide text-zinc-500">Monthly EMI</p>
                <p className="mt-1 text-sm font-semibold text-indigo-300">
                  ₹{applicationResult.emi?.emi?.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                <p className="text-[11px] uppercase tracking-wide text-zinc-500">Suggestion</p>
                <p className="mt-1 text-sm font-semibold text-amber-300">{applicationResult.suggestion}</p>
              </div>
            </div>
          </section>
        ) : null}

        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 lg:col-span-2">
            <h2 className="text-lg font-semibold text-white">Your Loan Applications</h2>

            {loansLoading ? (
              <p className="mt-3 text-sm text-zinc-400">Loading loan history...</p>
            ) : loans.length === 0 ? (
              <p className="mt-3 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-400">
                No loans yet. Apply now to get your eligibility decision.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {loans.map((loan) => (
                  <article key={loan._id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">₹{Number(loan.amount || 0).toLocaleString('en-IN')}</p>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${
                          loan.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {loan.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-zinc-300">{loan.reason}</p>
                    <div className="mt-3 grid gap-2 text-xs text-zinc-400 sm:grid-cols-4">
                      <p>EMI: ₹{Number(loan.emi || 0).toLocaleString('en-IN')}</p>
                      <p>Rate: {loan.interest}%</p>
                      <p>Months: {loan.duration}</p>
                      <p>Credit: {loan.creditScore}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
            <h2 className="text-lg font-semibold text-white">Smart Offers</h2>
            <div className="mt-3 space-y-3">
              {offers.map((offer) => (
                <article key={offer.title} className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                  <h3 className="text-sm font-semibold text-emerald-300">{offer.title}</h3>
                  <p className="mt-1 text-xs text-zinc-400">{offer.description}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default Loan
