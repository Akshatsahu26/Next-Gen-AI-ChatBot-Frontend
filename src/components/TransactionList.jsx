function TransactionList({ transactions = [] }) {
  return (
    <section className="rounded-2xl border border-white/70 bg-white/80 p-5 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">Recent Transactions</h3>

      <div className="space-y-3">
        {transactions.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No transactions found.</p>
        ) : (
          transactions.map((tx) => (
            <div
              key={tx._id}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{tx.category}</p>
                <p className="text-xs text-slate-500">{tx.description || 'No description'}</p>
              </div>
              <div className="text-right">
                <p
                  className={`text-sm font-semibold ${
                    tx.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {tx.type === 'credit' ? '+' : '-'}₹{Number(tx.amount).toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-slate-500">{new Date(tx.date).toLocaleDateString('en-IN')}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

export default TransactionList
