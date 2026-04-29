function EMIResult({ data }) {
  if (!data) return null

  return (
    <div className="mt-3 rounded-xl border border-zinc-700 bg-zinc-900/80 p-4 text-sm text-zinc-200">
      <p className="text-zinc-400">EMI Result</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <div>
          <p className="text-xs text-zinc-500">EMI</p>
          <p className="font-semibold text-emerald-400">₹{data.emi}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Total Interest</p>
          <p className="font-semibold">₹{data.totalInterest}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Total Payment</p>
          <p className="font-semibold">₹{data.totalPayment}</p>
        </div>
      </div>
    </div>
  )
}

export default EMIResult
