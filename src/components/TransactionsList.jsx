import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

function TransactionsList({ transactions, onViewAll, showViewAll = false, title }) {
  const { t, i18n } = useTranslation()
  const dateLocale = i18n.resolvedLanguage === 'hi' ? 'hi-IN' : 'en-IN'

  const formatDateTime = (value) => {
    if (!value) return '—'
    const parsed = new Date(value)
    if (Number.isNaN(parsed.getTime())) return '—'
    return parsed.toLocaleString(dateLocale, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">{title || t('transactions.recent')}</h2>
        {showViewAll ? (
          <button
            type="button"
            onClick={onViewAll}
            className="rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-emerald-400/60 hover:text-emerald-300"
          >
            View All
          </button>
        ) : null}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400">
              <th className="pb-2 font-medium">{t('transactions.date')}</th>
              <th className="pb-2 font-medium">{t('transactions.type')}</th>
              <th className="pb-2 font-medium">{t('transactions.counterparty')}</th>
              <th className="pb-2 text-right font-medium">{t('transactions.amount')}</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td className="py-4 text-zinc-400" colSpan={4}>
                  {t('transactions.none')}
                </td>
              </tr>
            ) : (
              transactions.map((item) => (
                <tr key={item._id || item.id} className="border-b border-zinc-800/70 text-zinc-200 last:border-none">
                  <td className="py-3">{formatDateTime(item.date || item.createdAt)}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1">
                      {item.type === 'credit' ? (
                        <ArrowDownLeft className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 text-rose-400" />
                      )}
                      <span className="capitalize">{item.type === 'credit' ? t('transactions.credit') : t('transactions.debit')}</span>
                    </span>
                  </td>
                  <td className="py-3 text-zinc-300">
                    {item.type === 'debit'
                      ? item.receiverAccount || item.toUser || '-'
                      : item.senderAccount || item.fromUser || '-'}
                  </td>
                  <td className={`py-3 text-right font-semibold ${item.type === 'credit' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {item.type === 'credit' ? '+' : '-'}₹{Number(item.amount).toLocaleString(dateLocale)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default TransactionsList
