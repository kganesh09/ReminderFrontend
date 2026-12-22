import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Eye, Pencil, Plus, Trash2, X } from 'lucide-react'
import { getClients } from '../../api/clients'
import {
  createReminder,
  deleteReminder,
  getReminder,
  getReminders,
  updateReminder,
  updateReminderStatus,
} from '../../api/reminders'

const pageSize = 10
const emptyReminder = {
  clientId: '',
  eventName: '',
  eventType: '',
  eventDate: '',
  startDate: '',
  productsToPromote: '',
  description: '',
}

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback

const formatDate = (date) => date ? new Date(`${date}T00:00:00`).toLocaleDateString() : '—'

export default function AdminReminders() {
  const [reminders, setReminders] = useState([])
  const [clients, setClients] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [clientFilter, setClientFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [clientsLoading, setClientsLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [busyReminderId, setBusyReminderId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingReminder, setEditingReminder] = useState(null)
  const [form, setForm] = useState(emptyReminder)
  const [formError, setFormError] = useState('')
  const [detailReminder, setDetailReminder] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const loadReminders = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await getReminders({
        page,
        limit: pageSize,
        status: statusFilter,
        clientId: clientFilter,
      })
      setReminders(result.reminders)
      setPagination(result.pagination)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to load reminders.'))
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, clientFilter])

  useEffect(() => {
    loadReminders()
  }, [loadReminders])

  useEffect(() => {
    let active = true

    const loadClients = async () => {
      setClientsLoading(true)

      try {
        const firstPage = await getClients(1, 100)
        const allClients = [...firstPage.clients]

        for (let currentPage = 2; currentPage <= firstPage.pagination.totalPages; currentPage += 1) {
          const result = await getClients(currentPage, 100)
          allClients.push(...result.clients)
        }

        if (active) setClients(allClients.filter((client) => client.isActive))
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError, 'Failed to load clients for reminders.'))
      } finally {
        if (active) setClientsLoading(false)
      }
    }

    loadClients()
    return () => {
      active = false
    }
  }, [])

  const openCreateForm = () => {
    setEditingReminder(null)
    setForm({ ...emptyReminder })
    setFormError('')
    setSuccess('')
    setFormOpen(true)
  }

  const openEditForm = async (reminder) => {
    setBusyReminderId(reminder.id)
    setError('')

    try {
      const currentReminder = await getReminder(reminder.id)
      setEditingReminder(currentReminder)
      setForm({
        clientId: String(currentReminder.clientId),
        eventName: currentReminder.eventName || '',
        eventType: currentReminder.eventType || '',
        eventDate: currentReminder.eventDate || '',
        startDate: currentReminder.startDate || '',
        productsToPromote: currentReminder.productsToPromote || '',
        description: currentReminder.description || '',
      })
      setFormError('')
      setSuccess('')
      setFormOpen(true)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to load reminder details.'))
    } finally {
      setBusyReminderId(null)
    }
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingReminder(null)
    setFormError('')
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

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setError('')
    setSuccess('')

    const payload = {
      ...form,
      clientId: Number(form.clientId),
      eventType: form.eventType || null,
      startDate: form.startDate || null,
      productsToPromote: form.productsToPromote || null,
      description: form.description || null,
    }

    try {
      const isEditing = Boolean(editingReminder)
      if (isEditing) {
        await updateReminder(editingReminder.id, payload)
        setSuccess('Reminder updated successfully.')
        closeForm()
        await loadReminders()
      } else {
        await createReminder(payload)
        setSuccess('Reminder created successfully.')
        closeForm()
        setPage(1)
        setStatusFilter('')
        setClientFilter('')
        if (page === 1 && !statusFilter && !clientFilter) await loadReminders()
      }
    } catch (requestError) {
      setFormError(getErrorMessage(requestError, 'Failed to save reminder.'))
    } finally {
      setSaving(false)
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
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to update reminder status.'))
    } finally {
      setBusyReminderId(null)
    }
  }

  const handleDelete = async (reminder) => {
    if (!window.confirm(`Delete "${reminder.eventName}" reminder?`)) return

    setBusyReminderId(reminder.id)
    setError('')
    setSuccess('')

    try {
      await deleteReminder(reminder.id)
      setSuccess('Reminder deleted successfully.')
      if (reminders.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1)
      } else {
        await loadReminders()
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to delete reminder.'))
    } finally {
      setBusyReminderId(null)
    }
  }

  const changeFilter = (setter, value) => {
    setter(value)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#17243B]">Reminders &amp; Schedule</h1>
          <p className="mt-2 text-slate-500">Manage and schedule client reminders.</p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          disabled={clientsLoading || clients.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#283B7C] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1e2e66] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          Add reminder
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}
      {success && (
        <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</p>
      )}
      {!clientsLoading && clients.length === 0 && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Create or activate a client before scheduling reminders.
        </p>
      )}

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
              aria-label="Filter reminders by status"
              value={statusFilter}
              onChange={(event) => changeFilter(setStatusFilter, event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
            >
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
            </select>
            <select
              aria-label="Filter reminders by client"
              value={clientFilter}
              onChange={(event) => changeFilter(setClientFilter, event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
            >
              <option value="">All clients</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>{client.fullName}</option>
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
                <th className="px-5 py-3 font-semibold">Event date</th>
                <th className="px-5 py-3 font-semibold">Ad start</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="6" className="px-5 py-12 text-center text-slate-500">Loading reminders…</td></tr>
              ) : reminders.length === 0 ? (
                <tr><td colSpan="6" className="px-5 py-12 text-center text-slate-500">No reminders found.</td></tr>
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
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">{formatDate(reminder.eventDate)}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">{formatDate(reminder.startDate)}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      reminder.status === 'COMPLETED' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {reminder.status === 'COMPLETED' ? 'Completed' : 'Pending'}
                    </span>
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
                        onClick={() => openEditForm(reminder)}
                        disabled={busyReminderId === reminder.id}
                        aria-label={`Edit ${reminder.eventName}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#283B7C] disabled:opacity-50"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(reminder)}
                        disabled={busyReminderId === reminder.id}
                        className="rounded-lg px-2 py-1 text-xs font-semibold text-[#283B7C] hover:bg-[#E5E5EF] disabled:opacity-50"
                      >
                        {busyReminderId === reminder.id ? 'Saving…' : reminder.status === 'COMPLETED' ? 'Reopen' : 'Complete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(reminder)}
                        disabled={busyReminderId === reminder.id}
                        aria-label={`Delete ${reminder.eventName}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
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
              onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
              disabled={page <= 1 || loading}
              className="rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((currentPage) => currentPage + 1)}
              disabled={!pagination || page >= pagination.totalPages || loading}
              className="rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="reminder-form-title" className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 id="reminder-form-title" className="text-xl font-bold text-[#17243B]">
                {editingReminder ? 'Edit reminder' : 'Add reminder'}
              </h2>
              <button type="button" onClick={closeForm} aria-label="Close form" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X size={19} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="reminder-client" className="mb-1.5 block text-sm font-medium text-slate-700">Client</label>
                <select
                  id="reminder-client"
                  required
                  disabled={Boolean(editingReminder)}
                  value={form.clientId}
                  onChange={(event) => setForm((current) => ({ ...current, clientId: event.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm disabled:bg-slate-100"
                >
                  <option value="">Choose a client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>{client.fullName} ({client.email})</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reminder-name" className="mb-1.5 block text-sm font-medium text-slate-700">Event name</label>
                  <input
                    id="reminder-name"
                    type="text"
                    required
                    maxLength={200}
                    value={form.eventName}
                    onChange={(event) => setForm((current) => ({ ...current, eventName: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#283B7C]"
                  />
                </div>
                <div>
                  <label htmlFor="reminder-type" className="mb-1.5 block text-sm font-medium text-slate-700">Event type</label>
                  <input
                    id="reminder-type"
                    type="text"
                    maxLength={100}
                    value={form.eventType}
                    onChange={(event) => setForm((current) => ({ ...current, eventType: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#283B7C]"
                  />
                </div>
                <div>
                  <label htmlFor="reminder-date" className="mb-1.5 block text-sm font-medium text-slate-700">Event date</label>
                  <input
                    id="reminder-date"
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={(event) => setForm((current) => ({ ...current, eventDate: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#283B7C]"
                  />
                </div>
                <div>
                  <label htmlFor="reminder-start-date" className="mb-1.5 block text-sm font-medium text-slate-700">Suggested ad start</label>
                  <input
                    id="reminder-start-date"
                    type="date"
                    value={form.startDate}
                    onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#283B7C]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reminder-products" className="mb-1.5 block text-sm font-medium text-slate-700">Products to promote</label>
                <textarea
                  id="reminder-products"
                  rows="2"
                  value={form.productsToPromote}
                  onChange={(event) => setForm((current) => ({ ...current, productsToPromote: event.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#283B7C]"
                />
              </div>
              <div>
                <label htmlFor="reminder-description" className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  id="reminder-description"
                  rows="3"
                  value={form.description}
                  onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#283B7C]"
                />
              </div>
              {formError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={closeForm} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-[#283B7C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e2e66] disabled:opacity-50">
                  {saving ? 'Saving…' : editingReminder ? 'Save changes' : 'Create reminder'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {(detailLoading || detailReminder) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="reminder-details-title" className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 id="reminder-details-title" className="text-xl font-bold text-[#17243B]">Reminder details</h2>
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
