function TransactionInsights({ data }) {
  if (!data) return null

  return (
    <div className="mt-3 rounded-xl border border-zinc-700 bg-zinc-900/80 p-4 text-sm text-zinc-200">
      <p className="text-zinc-400">Transaction Insights</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <p>
          Monthly Spend: <span className="font-semibold text-emerald-400">₹{Number(data.monthlyTotalSpending || 0).toLocaleString('en-IN')}</span>
        </p>
        <p>
          Top Category: <span className="font-semibold">{data.topCategory?.category || 'N/A'}</span>
        </p>
      </div>
      <p className="mt-2 text-zinc-300">
        MoM Change: {data.monthComparison?.percentageChange == null ? 'N/A' : `${data.monthComparison.percentageChange}%`}
      </p>
    </div>
  )
}

export default TransactionInsights
