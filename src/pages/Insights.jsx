import { useEffect, useMemo, useState } from 'react'
import PieChart from '../components/charts/PieChart'
import LineChart from '../components/charts/LineChart'
import { getInsights, getTransactions } from '../services/api'

function Insights() {
  const [insights, setInsights] = useState(null)
  const [transactions, setTransactions] = useState([])

  useEffect(() => {
    const loadInsights = async () => {
      try {
        const [insightRes, txRes] = await Promise.all([getInsights(), getTransactions()])
        setInsights(insightRes)
        setTransactions(txRes)
      } catch (error) {
        console.error('Failed to fetch insights', error)
      }
    }

    loadInsights()
  }, [])

  const pieData = useMemo(() => {
    return Object.entries(insights?.categoryBreakdown || {}).map(([name, value]) => ({
      name,
      value,
    }))
  }, [insights])

  const monthlyTrend = useMemo(() => {
    const monthMap = {}

    transactions
      .filter((tx) => tx.type === 'debit')
      .forEach((tx) => {
        const date = new Date(tx.date)
        const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        monthMap[month] = (monthMap[month] || 0) + Number(tx.amount || 0)
      })

    return Object.entries(monthMap)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([month, amount]) => ({ month, amount }))
  }, [transactions])

  const monthComparison = insights?.monthComparison
  const percentage = monthComparison?.percentageChange

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/70 bg-white/90 p-6 shadow-soft">
        <h1 className="text-2xl font-semibold text-slate-900">Spending Insights</h1>
        <div className="mt-5 grid gap-4 md:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs uppercase text-slate-500">Monthly Total</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              ₹{Number(insights?.monthlyTotalSpending || 0).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs uppercase text-slate-500">Top Category</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {insights?.topCategory?.category || 'N/A'}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs uppercase text-slate-500">Last Month</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              ₹{Number(monthComparison?.previousMonthSpending || 0).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs uppercase text-slate-500">Change</p>
            <p
              className={`mt-1 text-lg font-semibold ${
                percentage >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {percentage == null ? 'N/A' : `${percentage}%`}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/70 bg-white/90 p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Category Breakdown</h3>
          <div className="mt-3">
            <PieChart data={pieData} />
          </div>
        </div>
        <div className="rounded-2xl border border-white/70 bg-white/90 p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Monthly Trend</h3>
          <div className="mt-3">
            <LineChart data={monthlyTrend} />
          </div>
        </div>
      </section>
    </div>
  )
}

export default Insights
