import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

function BalanceCard({ balance = 0, initialHidden = true }) {
  const { t } = useTranslation()
  const [showBalance, setShowBalance] = useState(!initialHidden)

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)] transition hover:-translate-y-0.5">
      <p className="text-sm text-zinc-400">{t('balance.available')}</p>

      <div className="mt-2 flex items-center justify-between">
        <p className="text-3xl font-bold tracking-tight text-emerald-400">
          {showBalance ? `₹ ${Math.abs(Number(balance)).toLocaleString('en-IN')}` : '₹ ****'}
        </p>
        <button
          type="button"
          onClick={() => setShowBalance((prev) => !prev)}
          className="rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300"
          aria-label={showBalance ? t('balance.hide') : t('balance.show')}
        >
          {showBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </section>
  )
}

export default BalanceCard
