import { BotMessageSquare } from 'lucide-react'

function AIWidget({ onOpenChat }) {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">AI Assistant</h2>
          <p className="mt-1 text-sm text-zinc-400">Need help with spending, fraud alerts, or account queries?</p>
        </div>
        <BotMessageSquare className="h-6 w-6 text-emerald-400" />
      </div>

      <button
        type="button"
        onClick={onOpenChat}
        className="mt-4 inline-flex rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:scale-[1.02] hover:bg-emerald-500/20"
      >
        Ask BankSeva AI
      </button>
    </section>
  )
}

export default AIWidget
