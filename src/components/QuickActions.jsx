import { ArrowRightLeft, BadgeIndianRupee, CircleDollarSign, FileWarning } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const actions = [
  { key: 'checkBalance', icon: CircleDollarSign },
  { key: 'sendMoney', icon: ArrowRightLeft },
  { key: 'viewTransactions', icon: BadgeIndianRupee },
  { key: 'raiseComplaint', icon: FileWarning },
]

function QuickActions({ onAction }) {
  const { t } = useTranslation()

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
      <h2 className="text-lg font-semibold text-white">{t('quickActions.title')}</h2>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {actions.map((action) => (
          <button
            key={action.key}
            type="button"
            onClick={() => onAction(action.key)}
            className="group flex items-center justify-between rounded-xl border border-zinc-700 bg-zinc-800/60 px-4 py-3 text-left transition duration-300 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:bg-zinc-800"
          >
            <span className="flex items-center gap-2 text-sm font-medium text-zinc-100">
              <action.icon className="h-4 w-4 text-emerald-400 transition group-hover:scale-110" />
              {t(`quickActions.${action.key}`)}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default QuickActions
