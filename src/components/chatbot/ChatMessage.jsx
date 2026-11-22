import { Bot, User, CheckCircle2, XCircle } from 'lucide-react'

function ChatMessage({ role, text, content, timestamp, isTyping = false, action = null, onSend }) {
  const isUser = role === 'user'
  const displayText = text ?? content

  return (
    <div className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser ? (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
          <Bot className="h-4 w-4" />
        </div>
      ) : null}

      <div
        className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-5 ${
          isUser
            ? 'rounded-br-md bg-emerald-500 text-zinc-950'
            : 'rounded-bl-md border border-zinc-700 bg-zinc-800 text-zinc-100'
        }`}
      >
        {isTyping ? (
          <div className="flex flex-col gap-1 py-1">
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-400" />
            </div>
            <span className="text-[10px] italic text-zinc-400">BankSeva AI is typing...</span>
          </div>
        ) : (
          <p className="whitespace-pre-wrap">{displayText}</p>
        )}

        {timestamp && !isTyping ? (
          <p className={`mt-1 text-[11px] ${isUser ? 'text-zinc-900/80' : 'text-zinc-400'}`}>{timestamp}</p>
        ) : null}

        {!isUser && action?.type === 'quick_replies' && action.data?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {action.data.map((reply, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSend && onSend(reply)}
                className="rounded-full border border-emerald-500/50 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400 transition hover:bg-emerald-500/20"
              >
                {reply}
              </button>
            ))}
          </div>
        )}

        {!isUser && action?.type === 'loan_result' && action.data?.summary && (
          <div className="mt-3 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900/50">
            <div className={`flex items-center gap-2 border-b border-zinc-700 px-3 py-2 text-sm font-medium ${action.data.status === 'approved' ? 'text-emerald-400' : 'text-red-400'}`}>
              {action.data.status === 'approved' ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              {action.data.status === 'approved' ? 'Loan Approved' : 'Application Rejected'}
            </div>
            <div className="space-y-1.5 p-3 text-xs text-zinc-300">
              <div className="flex justify-between"><span className="text-zinc-500">Amount</span><span className="font-medium text-zinc-200">₹{action.data.summary.loanAmount?.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Interest Rate</span><span className="font-medium text-zinc-200">{action.data.summary.interestRate}%</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Duration</span><span className="font-medium text-zinc-200">{action.data.summary.durationMonths} months</span></div>
              <div className="my-2 h-px bg-zinc-800" />
              <div className="flex justify-between"><span className="text-zinc-500">Monthly EMI</span><span className="font-medium text-emerald-400">₹{action.data.summary.monthlyEMI?.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Total Interest</span><span className="font-medium text-red-400">₹{action.data.summary.totalInterest?.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Credit Score</span><span className="font-medium text-blue-400">{action.data.summary.creditScore}</span></div>
            </div>
          </div>
        )}
      </div>

      {isUser ? (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-700 text-zinc-200">
          <User className="h-4 w-4" />
        </div>
      ) : null}
    </div>
  )
}

export default ChatMessage
