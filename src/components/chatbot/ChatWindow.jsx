import { Bot, X, VolumeX } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import ChatInput from './ChatInput'
import ChatMessage from './ChatMessage'

const quickReplies = [
  { label: 'Check EMI', value: 'calculate emi 100000 10% 12 months' },
  { label: 'Report Fraud', value: 'fraud message received, what should I do?' },
  { label: 'Transaction Help', value: 'transaction issue: I need help understanding my recent spending' },
  { label: 'Apply Loan', value: 'loan issue: how can I improve loan approval chances?' },
]

const formatTime = (date) =>
  new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })

function ChatWindow({ open, onClose, messages, onSend, isTyping, isSpeaking, stopAudio, user }) {
  console.log('ChatWindow received messages:', messages)
  console.log('ChatWindow messages count:', messages?.length)
  const listRef = useRef(null)

  useEffect(() => {
    if (!listRef.current) return
    listRef.current.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: 'smooth'
    })
  }, [messages, isTyping, open])

  const renderedMessages = useMemo(
    () =>
      messages.map((message) => ({
        ...message,
        timestamp: message.createdAt ? formatTime(message.createdAt) : null,
      })),
    [messages]
  )

  return (
    <section
      className={`fixed bottom-24 right-5 z-50 flex h-[500px] w-[350px] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-zinc-700/80 bg-zinc-900 shadow-[0_20px_70px_rgba(0,0,0,0.6)] transition-all duration-300 sm:right-6 ${
        open ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
      }`}
    >
      <header className="flex items-center justify-between border-b border-zinc-800 bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3 text-zinc-950">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-zinc-950/10 backdrop-blur">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold">BankSeva Assistant</h3>
            <p className="text-xs font-medium text-zinc-900/80">Online</p>
            <p className="text-[11px] font-semibold text-zinc-900/80">
              {user?.name ? `Logged in: ${user.name}` : 'Logged in: Guest'}
              {user?.accountNumber ? ` • A/c ${user.accountNumber}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isSpeaking && (
            <button
              type="button"
              onClick={stopAudio}
              className="inline-flex h-8 px-2.5 items-center justify-center rounded-full bg-zinc-950/20 text-zinc-950 transition hover:bg-zinc-950/30 font-semibold text-xs gap-1.5"
              title="Stop speaking"
              aria-label="Stop audio"
            >
              <VolumeX className="h-4 w-4" /> STOP
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-950/10 transition hover:bg-zinc-950/20"
            aria-label="Close chat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-zinc-900 px-3 py-4">
        {renderedMessages.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-3 text-sm text-zinc-400">
            Ask anything about fraud, EMI, transactions, or complaints.
          </div>
        ) : (
          renderedMessages
            .filter(
              (msg) =>
                msg &&
                msg.text &&
                String(msg.text).trim() !== ''
            )
            .map((msg) => (
              <ChatMessage
                key={msg.id}
                role={msg.role}
                text={msg.text}
                timestamp={msg.timestamp}
                action={msg.action}
                onSend={onSend}
              />
            ))
        )}

        {isTyping ? <ChatMessage role="assistant" text="" isTyping /> : null}
      </div>

      <div className="border-t border-zinc-800 bg-zinc-900 px-3 py-2.5">
        <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500">Quick actions</p>
        <div className="flex flex-wrap gap-2">
          {quickReplies.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSend(item.value)}
              disabled={isTyping}
              className="rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs text-zinc-200 transition hover:border-emerald-500/50 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <ChatInput onSend={onSend} disabled={isTyping} />
    </section>
  )
}

export default ChatWindow
