import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import ComplaintBox from '../components/ComplaintBox'
import Navbar from '../components/Navbar'
import { chatWithAI, logoutUser } from '../services/api'
import { clearAuthSession, getStoredUser } from '../utils/authStorage'

function ChatUI() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState([])
  const [selectedFeature, setSelectedFeature] = useState(null)
  const [loading, setLoading] = useState(false)

  const user = getStoredUser()

  const onLogout = async () => {
    try {
      await logoutUser()
    } catch {
      // no-op
    } finally {
      clearAuthSession()
      navigate('/', { replace: true })
    }
  }

  const sendMessage = async (event) => {
    event.preventDefault()
    if (!chatInput.trim()) return

    const outgoing = { role: 'user', text: chatInput }
    setChatMessages((prev) => [...prev, outgoing])
    setLoading(true)

    try {
      const response = await chatWithAI({ message: chatInput, userId: user?._id || 'user-001' })

      const normalizedType = response?.type || 'general'
      const normalizedText = response?.message || response?.text || t('chat.failed')

      setChatMessages((prev) => [...prev, { role: 'assistant', text: normalizedText }])
      setSelectedFeature({ type: normalizedType })
      setChatInput('')
    } catch (error) {
      setChatMessages((prev) => [...prev, { role: 'assistant', text: error?.response?.data?.message || t('chat.failed') }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar userName={user?.name} onLogout={onLogout} />

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-[0_12px_45px_rgba(0,0,0,0.3)]">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-white">{t('chat.title')}</h1>
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300"
            >
              {t('navbar.backHome')}
            </button>
          </div>

          <div className="mb-4 h-64 space-y-2 overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-950/80 p-3">
            {chatMessages.length === 0 ? (
              <p className="text-sm text-zinc-500">{t('chat.empty')}</p>
            ) : (
              chatMessages.map((msg, idx) => (
                <div
                  key={`${msg.role}-${idx}`}
                  className={`max-w-[90%] rounded-lg px-3 py-2 text-sm ${
                    msg.role === 'user'
                      ? 'ml-auto bg-emerald-500/15 text-emerald-200'
                      : 'bg-zinc-800 text-zinc-200'
                  }`}
                >
                  {msg.text}
                </div>
              ))
            )}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder={t('chat.inputPlaceholder')}
              className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-100 outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading ? '...' : t('chat.send')}
            </button>
          </form>

          {selectedFeature?.type === 'complaint' ? (
            <ComplaintBox
              userId={user?._id || 'user-001'}
              compact
              onSuccess={() => setChatMessages((prev) => [...prev, { role: 'assistant', text: t('chat.complaintSuccess') }])}
            />
          ) : null}
        </div>
      </main>
    </div>
  )
}

export default ChatUI
