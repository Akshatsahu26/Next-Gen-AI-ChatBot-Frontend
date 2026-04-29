import { useEffect, useState } from 'react'
import { getNotifications, markNotificationRead } from '../services/api'

function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)

  const unreadCount = notifications.filter((item) => !item.read).length

  const loadNotifications = async () => {
    setLoading(true)
    try {
      const list = await getNotifications()
      setNotifications(list)
    } catch (error) {
      console.error('Failed to fetch notifications', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  useEffect(() => {
    if (open) {
      loadNotifications()
    }
  }, [open])

  const markAsRead = async (id) => {
    try {
      await markNotificationRead(id)
      setNotifications((prev) =>
        prev.map((item) => (item._id === id ? { ...item, read: true } : item))
      )
    } catch (error) {
      console.error('Failed to mark notification as read', error)
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/80 text-slate-700 shadow-sm transition hover:scale-[1.02] hover:text-slate-900"
      >
        <span className="text-lg">🔔</span>
        {unreadCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-white/70 bg-white/95 p-3 shadow-soft backdrop-blur-xl">
          <div className="mb-2 flex items-center justify-between px-1">
            <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>

          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {loading ? (
              <p className="py-4 text-center text-sm text-slate-500">Loading...</p>
            ) : notifications.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">No notifications yet.</p>
            ) : (
              notifications.map((item) => (
                <div
                  key={item._id}
                  className={`rounded-xl border p-3 text-left ${
                    item.read ? 'border-slate-200 bg-slate-50' : 'border-indigo-100 bg-indigo-50/80'
                  }`}
                >
                  <p className="text-sm text-slate-800">{item.message}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wide text-slate-500">{item.type}</span>
                    {!item.read ? (
                      <button
                        type="button"
                        onClick={() => markAsRead(item._id)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        Mark read
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-600">Read</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default NotificationBell
