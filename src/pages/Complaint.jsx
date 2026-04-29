import { useEffect, useState } from 'react'
import { createComplaint, getComplaints } from '../services/api'

function Complaint() {
  const [form, setForm] = useState({
    userId: 'user-001',
    title: '',
    description: '',
  })
  const [complaints, setComplaints] = useState([])
  const [selectedTicket, setSelectedTicket] = useState('')

  const loadComplaints = async () => {
    try {
      const data = await getComplaints()
      setComplaints(data)
    } catch (error) {
      console.error('Failed to fetch complaints', error)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadComplaints()
  }, [])

  const onSubmit = async (event) => {
    event.preventDefault()
    try {
      await createComplaint(form)
      setForm((prev) => ({ ...prev, title: '', description: '' }))
      loadComplaints()
    } catch (error) {
      console.error('Failed to create complaint', error)
    }
  }

  const selected = complaints.find((item) => item.ticketId === selectedTicket)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-white/70 bg-white/90 p-6 shadow-soft">
        <h1 className="text-2xl font-semibold text-slate-900">Create Complaint</h1>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <input
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="Title"
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none ring-indigo-200 transition focus:ring"
          />
          <textarea
            rows="4"
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            placeholder="Describe your issue"
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none ring-indigo-200 transition focus:ring"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Submit Complaint
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-white/70 bg-white/90 p-6 shadow-soft">
        <h2 className="text-xl font-semibold text-slate-900">Ticket Status</h2>

        <select
          value={selectedTicket}
          onChange={(event) => setSelectedTicket(event.target.value)}
          className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none ring-indigo-200 transition focus:ring"
        >
          <option value="">Select ticket</option>
          {complaints.map((item) => (
            <option key={item._id} value={item.ticketId}>
              {item.ticketId}
            </option>
          ))}
        </select>

        {selected ? (
          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="text-xs uppercase text-slate-500">Status</p>
            <p className="text-lg font-semibold text-indigo-600">{selected.status}</p>
            <p className="mt-2 text-sm text-slate-700">{selected.title}</p>
          </div>
        ) : null}

        <h3 className="mt-6 text-sm font-semibold text-slate-700">All Complaints</h3>
        <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
          {complaints.map((item) => (
            <div key={item._id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">{item.ticketId}</p>
              <p className="text-sm font-medium text-slate-900">{item.title}</p>
              <p className="text-xs text-slate-600">{item.status}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Complaint
