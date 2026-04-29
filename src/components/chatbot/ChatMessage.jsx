import { Bot, User } from 'lucide-react'

function ChatMessage({ role, text, timestamp, isTyping = false }) {
  const isUser = role === 'user'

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
          <div className="flex items-center gap-1 py-1">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-300 [animation-delay:-0.2s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-300 [animation-delay:-0.1s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-300" />
          </div>
        ) : (
          <p className="whitespace-pre-wrap">{text}</p>
        )}

        {timestamp && !isTyping ? (
          <p className={`mt-1 text-[11px] ${isUser ? 'text-zinc-900/80' : 'text-zinc-400'}`}>{timestamp}</p>
        ) : null}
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
