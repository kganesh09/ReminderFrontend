import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, CheckCircle, Eye, X } from 'lucide-react'
import {
  getMyReminders,
  getReminder,
  updateReminderStatus,
} from '../../api/reminders'

const formatDate = (date) => date ? new Date(`${date}T00:00:00`).toLocaleDateString() : '—'

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback

export default function ClientReminders() {
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyReminderId, setBusyReminderId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [detailReminder, setDetailReminder] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const loadReminders = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      setReminders(await getMyReminders())
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to load your reminders.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadReminders()
  }, [loadReminders])

  const handleStatusChange = async (reminder) => {
    const nextStatus = reminder.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED'
    setBusyReminderId(reminder.id)
    setError('')
    setSuccess('')

    try {
      await updateReminderStatus(reminder.id, nextStatus)
      setSuccess(`"${reminder.eventName}" marked ${nextStatus.toLowerCase()}.`)
      await loadReminders()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to update reminder status.'))
    } finally {
      setBusyReminderId(null)
    }
  }

  const openDetails = async (reminder) => {
    setDetailLoading(true)
    setDetailReminder(null)
    setError('')

    try {
      setDetailReminder(await getReminder(reminder.id))
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to load reminder details.'))
    } finally {
      setDetailLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#17243B]">My Reminders</h1>
        <p className="mt-2 text-slate-500">View your assigned reminders and schedules.</p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}
      {success && (
        <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</p>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#EDF0F5] bg-white px-5 py-12 text-center text-slate-500">Loading reminders…</div>
      ) : reminders.length === 0 ? (
        <div className="rounded-2xl border border-[#EDF0F5] bg-white px-5 py-12 text-center">
          <CalendarDays size={28} className="mx-auto text-slate-400" />
          <p className="mt-3 font-medium text-slate-700">No reminders yet</p>
          <p className="mt-1 text-sm text-slate-500">Reminders assigned to you will show here.</p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {reminders.map((reminder) => (
            <article key={reminder.id} className="rounded-2xl border border-[#EDF0F5] bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#283B7C]">{reminder.eventType || 'Reminder'}</p>
                  <h2 className="mt-1 text-lg font-semibold text-[#17243B]">{reminder.eventName}</h2>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  reminder.status === 'COMPLETED' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {reminder.status === 'COMPLETED' ? 'Completed' : 'Pending'}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500">Event date</p>
                  <p className="mt-1 font-medium text-slate-800">{formatDate(reminder.eventDate)}</p>
                </div>
                <div>
                  <p className="text-slate-500">Suggested ad start</p>
                  <p className="mt-1 font-medium text-slate-800">{formatDate(reminder.startDate)}</p>
                </div>
              </div>

              {reminder.productsToPromote && (
                <div className="mt-4">
                  <p className="text-sm text-slate-500">Products to promote</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">{reminder.productsToPromote}</p>
                </div>
              )}

              <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => openDetails(reminder)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Eye size={16} />
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange(reminder)}
                  disabled={busyReminderId === reminder.id}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#283B7C] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1e2e66] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle size={16} />
                  {busyReminderId === reminder.id ? 'Saving…' : reminder.status === 'COMPLETED' ? 'Reopen' : 'Mark complete'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {(detailLoading || detailReminder) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="client-reminder-details-title" className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 id="client-reminder-details-title" className="text-xl font-bold text-[#17243B]">Reminder details</h2>
              <button type="button" onClick={() => setDetailReminder(null)} aria-label="Close details" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X size={19} />
              </button>
            </div>
            {detailLoading ? <p className="text-slate-500">Loading reminder…</p> : detailReminder && (
              <dl className="space-y-4 text-sm">
                <div><dt className="text-slate-500">Event</dt><dd className="mt-1 font-medium text-slate-800">{detailReminder.eventName}</dd></div>
                <div><dt className="text-slate-500">Type</dt><dd className="mt-1 text-slate-800">{detailReminder.eventType || '—'}</dd></div>
                <div><dt className="text-slate-500">Event date</dt><dd className="mt-1 text-slate-800">{formatDate(detailReminder.eventDate)}</dd></div>
                <div><dt className="text-slate-500">Suggested ad start</dt><dd className="mt-1 text-slate-800">{formatDate(detailReminder.startDate)}</dd></div>
                <div><dt className="text-slate-500">Products to promote</dt><dd className="mt-1 whitespace-pre-wrap text-slate-800">{detailReminder.productsToPromote || '—'}</dd></div>
                <div><dt className="text-slate-500">Description</dt><dd className="mt-1 whitespace-pre-wrap text-slate-800">{detailReminder.description || '—'}</dd></div>
                <div><dt className="text-slate-500">Status</dt><dd className="mt-1 text-slate-800">{detailReminder.status}</dd></div>
              </dl>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
