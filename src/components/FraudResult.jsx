function FraudResult({ data }) {
  if (!data) return null

  const riskColor = {
    High: 'text-rose-400',
    Medium: 'text-amber-400',
    Low: 'text-emerald-400',
  }

  return (
    <div className="mt-3 rounded-xl border border-zinc-700 bg-zinc-900/80 p-4 text-sm">
      <p className="text-zinc-400">Fraud Analysis</p>
      <p className={`mt-1 text-lg font-semibold ${riskColor[data.riskLevel] || 'text-zinc-200'}`}>
        {data.riskLevel} Risk ({data.riskScore}%)
      </p>
      <p className="mt-1 text-zinc-300">{data.explanation}</p>
    </div>
  )
}

export default FraudResult
