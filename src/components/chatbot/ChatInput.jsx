import { Mic, SendHorizontal, MicOff } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useSpeechToText } from '../../hooks/useSpeechToText'

function ChatInput({ onSend, disabled }) {
  const [value, setValue] = useState('')

  const handleSpeechResult = (transcript) => {
    setValue((prev) => (prev ? `${prev} ${transcript}` : transcript))
  }

  const { isListening, startListening, stopListening, error } = useSpeechToText({
    onResult: handleSpeechResult,
  })

  useEffect(() => {
    if (error) {
      console.warn('Speech Recognition Error:', error)
      if (error === 'network') {
        alert("Microphone network error: Your browser's speech recognition service is unreachable. If you are using Brave or Chromium, native speech services might be disabled. Please try in Google Chrome.")
      }
    }
  }, [error])

  const submit = (event) => {
    event.preventDefault()

    const trimmed = value.trim()
    if (!trimmed || disabled) return

    onSend(trimmed)
    setValue('')
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2 border-t border-zinc-800 bg-zinc-900/80 p-3">
      <button
        type="button"
        title={isListening ? 'Listening... Click to stop' : 'Start voice input'}
        onClick={isListening ? stopListening : startListening}
        disabled={disabled}
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition relative ${
          isListening
            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
            : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-emerald-500/50 hover:text-emerald-300'
        } disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {isListening ? (
          <>
            <span className="absolute -inset-1 animate-ping rounded-full bg-emerald-500/30"></span>
            <MicOff className="h-5 w-5 relative z-10" />
          </>
        ) : (
          <Mic className="h-5 w-5" />
        )}
      </button>

      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={isListening ? 'Listening...' : 'Type your message...'}
        disabled={disabled}
        className="h-10 flex-1 rounded-full border border-zinc-700 bg-zinc-950 px-4 text-sm text-zinc-100 outline-none ring-emerald-500/30 placeholder:text-zinc-500 focus:border-emerald-500 focus:ring disabled:opacity-70"
      />

      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <SendHorizontal className="h-4.5 w-4.5" />
      </button>
    </form>
  )
}

export default ChatInput
