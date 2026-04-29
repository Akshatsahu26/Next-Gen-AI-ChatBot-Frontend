import { CreditCard, Mail, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'

function AccountCard({ user }) {
  const { t } = useTranslation()

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)] transition hover:-translate-y-0.5">
      <h2 className="text-lg font-semibold text-white">{t('account.overview')}</h2>

      <div className="mt-4 space-y-3 text-sm text-zinc-300">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-emerald-400" />
          <span>{user?.name || '—'}</span>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-emerald-400" />
          <span>{user?.email || '—'}</span>
        </div>
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-emerald-400" />
          <span>{user?.accountNumber || '—'}</span>
        </div>
      </div>

      <p className="mt-5 text-xs text-zinc-500">{t('account.secureNote')}</p>
    </section>
  )
}

export default AccountCard
