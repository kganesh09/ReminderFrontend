import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Eye, X } from 'lucide-react'
import { getClients } from '../../api/clients'
import { getReminders, getReminder, updateReminderStatus } from '../../api/reminders'
import CalendarView from '../../components/CalendarView'

const pageSize = 10
const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback
const formatDate = (date) => date ? new Date(`${date}T00:00:00`).toLocaleDateString() : '—'

export default function EmployeeReminders() {
  const [reminders, setReminders] = useState([])
  const [clients, setClients] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [clientFilter, setClientFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyReminderId, setBusyReminderId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [detailReminder, setDetailReminder] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const viewMode = 'calendar'
  const [calendarDayDetail, setCalendarDayDetail] = useState(null)

  const loadReminders = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await getReminders({ page: 1, limit: 100 })
      setReminders(result.reminders)
      setPagination(result.pagination)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load reminders.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadReminders() }, [loadReminders])

  useEffect(() => {
    let active = true
    const loadClients = async () => {
      try {
        const firstPage = await getClients(1, 100)
        const allClients = [...firstPage.clients]
        for (let p = 2; p <= firstPage.pagination.totalPages; p++) {
          const result = await getClients(p, 100)
          allClients.push(...result.clients)
        }
        if (active) setClients(allClients.filter((c) => c.isActive))
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load clients.'))
      }
    }
    loadClients()
    return () => { active = false }
  }, [])

  const openDetails = async (reminder) => {
    setDetailLoading(true)
    setDetailReminder(null)
    setError('')
    try {
      setDetailReminder(await getReminder(reminder.id))
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load reminder details.'))
    } finally {
      setDetailLoading(false)
    }
  }

  const handleStatusChange = async (reminder) => {
    const nextStatus = reminder.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED'
    setBusyReminderId(reminder.id)
    setError('')
    setSuccess('')
    try {
      await updateReminderStatus(reminder.id, nextStatus)
      setSuccess(`Reminder marked ${nextStatus.toLowerCase()}.`)
      await loadReminders()
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update reminder status.'))
    } finally {
      setBusyReminderId(null)
    }
  }

  const changeFilter = (setter, value) => { setter(value); setPage(1) }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#17243B]">Reminders &amp; Schedule</h1>
          <p className="mt-2 text-slate-500">View and manage client reminders.</p>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}
      {success && (
        <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</p>
      )}

      {viewMode === 'calendar' && (
        <>
          <CalendarView reminders={reminders} onDayClick={setCalendarDayDetail} onStatusChange={handleStatusChange} onOpenDetails={openDetails} busyReminderId={busyReminderId} />
          {calendarDayDetail && (
            <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/40 p-3 sm:items-center sm:p-4">
              <section className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:max-h-[calc(100dvh-2rem)] sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-bold text-[#17243B]">
                    {new Date(calendarDayDetail.year, calendarDayDetail.month, calendarDayDetail.day)
                      .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </h2>
                  <button type="button" onClick={() => setCalendarDayDetail(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                    <X size={18} />
                  </button>
                </div>
                {calendarDayDetail.festivals.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#F97316] mb-2">Festivals</p>
                    <ul className="space-y-1">
                      {calendarDayDetail.festivals.map((f, i) => (
                        <li key={i} className="text-sm text-slate-700 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#F97316] shrink-0" />
                          {f.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {calendarDayDetail.reminders.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#283B7C] mb-2">Reminders</p>
                    <ul className="space-y-2">
                      {calendarDayDetail.reminders.map((r) => (
                        <li key={r.id} className="rounded-xl bg-slate-50 p-3">
                          <p className="font-medium text-sm text-[#17243B]">{r.eventName}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{r.client?.fullName || `Client #${r.clientId}`}</p>
                          <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                            r.status === 'COMPLETED' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                          }`}>{r.status === 'COMPLETED' ? 'Completed' : 'Pending'}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}

      {viewMode === 'list' && (
      <section className="overflow-hidden rounded-2xl border border-[#EDF0F5] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#EDF0F5] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDE9FF] text-[#283B7C]">
              <CalendarDays size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-[#17243B]">Reminder list</h2>
              <p className="text-sm text-slate-500">{pagination?.total ?? 0} total reminders</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => changeFilter(setStatusFilter, e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
            >
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
            </select>
            <select
              aria-label="Filter by client"
              value={clientFilter}
              onChange={(e) => changeFilter(setClientFilter, e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
            >
              <option value="">All clients</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.fullName}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-max text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Event</th>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Date / Day</th>
                <th className="px-5 py-3 font-semibold">Work Type</th>
                <th className="px-5 py-3 font-semibold">Social Media</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Completed By</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="8" className="px-5 py-12 text-center text-slate-500">Loading reminders…</td></tr>
              ) : reminders.length === 0 ? (
                <tr><td colSpan="8" className="px-5 py-12 text-center text-slate-500">No reminders found.</td></tr>
              ) : reminders.map((reminder) => (
                <tr key={reminder.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="font-medium text-[#17243B]">{reminder.eventName}</p>
                    <p className="mt-1 text-xs text-slate-500">{reminder.eventType || 'Event'}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-700">{reminder.client?.fullName || `Client #${reminder.clientId}`}</p>
                    {reminder.client?.email && <p className="mt-1 text-xs text-slate-500">{reminder.client.email}</p>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    <p>{formatDate(reminder.eventDate)}</p>
                    <p className="text-xs text-slate-400">{reminder.eventDate ? new Date(`${reminder.eventDate}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long' }) : '—'}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {reminder.workType ? (
                      <span className="rounded-full bg-[#EEF2FF] px-2.5 py-1 text-xs font-semibold text-[#283B7C]">
                        {reminder.workType === 'DEVELOPER' ? 'Developer' : reminder.workType === 'DIGITAL_MARKETER' ? 'Digital Marketer' : 'Content Creator'}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      reminder.postOnSocialMedia ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {reminder.postOnSocialMedia ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      reminder.status === 'COMPLETED' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {reminder.status === 'COMPLETED' ? 'Completed' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600 text-sm">
                    {reminder.completedBy?.fullName || '—'}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openDetails(reminder)}
                        aria-label={`View ${reminder.eventName}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#283B7C]"
                      >
                        <Eye size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(reminder)}
                        disabled={busyReminderId === reminder.id}
                        className="rounded-lg px-2 py-1 text-xs font-semibold text-[#283B7C] hover:bg-[#E5E5EF] disabled:opacity-50"
                      >
                        {busyReminderId === reminder.id ? 'Saving…' : reminder.status === 'COMPLETED' ? 'Reopen' : 'Complete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#EDF0F5] px-5 py-4 text-sm">
          <p className="text-slate-500">Page {pagination?.page || page} of {pagination?.totalPages || 1}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              className="rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              disabled={!pagination || page >= pagination.totalPages || loading}
              className="rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
      )}

      {(detailLoading || detailReminder) && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/40 p-3 sm:items-center sm:p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="emp-reminder-details-title" className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:max-h-[calc(100dvh-2rem)] sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 id="emp-reminder-details-title" className="text-xl font-bold text-[#17243B]">Reminder details</h2>
              <button type="button" onClick={() => setDetailReminder(null)} aria-label="Close details" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X size={19} />
              </button>
            </div>
            {detailLoading ? <p className="text-slate-500">Loading reminder…</p> : detailReminder && (
              <dl className="space-y-4 text-sm">
                <div><dt className="text-slate-500">Date and day</dt><dd className="mt-1 text-slate-800">{formatDate(detailReminder.eventDate)} &mdash; {detailReminder.eventDate ? new Date(`${detailReminder.eventDate}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long' }) : '—'}</dd></div>
                <div><dt className="text-slate-500">Work to be done</dt><dd className="mt-1 whitespace-pre-wrap text-slate-800">{detailReminder.workDescription || '—'}</dd></div>
                <div><dt className="text-slate-500">Work type</dt><dd className="mt-1 text-slate-800">{detailReminder.workType === 'DEVELOPER' ? 'Developer' : detailReminder.workType === 'DIGITAL_MARKETER' ? 'Digital Marketer' : detailReminder.workType === 'CONTENT_CREATOR' ? 'Content Creator' : '—'}</dd></div>
                <div><dt className="text-slate-500">Post on social media</dt><dd className="mt-1 text-slate-800">{detailReminder.postOnSocialMedia ? 'Yes' : 'No'}</dd></div>
                <div><dt className="text-slate-500">Status</dt><dd className="mt-1 text-slate-800">{detailReminder.status}</dd></div>
                <div><dt className="text-slate-500">Completed by</dt><dd className="mt-1 text-slate-800">{detailReminder.completedBy?.fullName || '—'}</dd></div>
              </dl>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
