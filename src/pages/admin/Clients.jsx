
import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, UserRound, X } from 'lucide-react'
import {
  createClient,
  deleteClient,
  getClient,
  getClients,
  updateClient,
  updateClientStatus,
} from '../../api/clients'

const pageSize = 10

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback

export default function Clients({ readOnly = false }) {
  const [clients, setClients] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyClientId, setBusyClientId] = useState(null)
  const [editingClient, setEditingClient] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [formError, setFormError] = useState('')

  const loadClients = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await getClients(page, pageSize)
      setClients(data.clients)
      setPagination(data.pagination)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to load clients.'))
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    loadClients()
  }, [loadClients])

  const openCreateForm = () => {
    setEditingClient(null)
    setForm({ fullName: '', email: '', password: '' })
    setFormError('')
    setSuccess('')
    setFormOpen(true)
  }

  const openEditForm = async (client) => {
    setBusyClientId(client.id)
    setError('')

    try {
      const currentClient = await getClient(client.id)
      setEditingClient(currentClient)
      setForm({ fullName: currentClient.fullName, email: currentClient.email, password: '' })
      setFormError('')
      setSuccess('')
      setFormOpen(true)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to load client details.'))
    } finally {
      setBusyClientId(null)
    }
  }

  const closeForm = () => {
    setEditingClient(null)
    setFormError('')
    setFormOpen(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setError('')
    setSuccess('')

    try {
      const wasEditing = Boolean(editingClient)
      if (wasEditing) {
        await updateClient(editingClient.id, {
          fullName: form.fullName,
          email: form.email,
        })
        setSuccess('Client updated successfully.')
      } else {
        await createClient(form)
        setSuccess('Client created successfully.')
        setPage(1)
      }

      closeForm()
      if (!wasEditing && page !== 1) {
        setPage(1)
      } else {
        await loadClients()
      }
    } catch (requestError) {
      setFormError(getErrorMessage(requestError, 'Failed to save client.'))
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (client) => {
    setBusyClientId(client.id)
    setError('')
    setSuccess('')

    try {
      await updateClientStatus(client.id, !client.isActive)
      setSuccess(`Client ${client.isActive ? 'deactivated' : 'activated'} successfully.`)
      await loadClients()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to update client status.'))
    } finally {
      setBusyClientId(null)
    }
  }

  const handleDelete = async (client) => {
    if (!window.confirm(`Delete ${client.fullName}? This client will no longer appear in the list.`)) {
      return
    }

    setBusyClientId(client.id)
    setError('')
    setSuccess('')

    try {
      await deleteClient(client.id)
      setSuccess('Client deleted successfully.')
      if (clients.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1)
      } else {
        await loadClients()
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Failed to delete client.'))
    } finally {
      setBusyClientId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#17243B]">Clients</h1>
          <p className="mt-2 text-slate-500">Manage client accounts and access.</p>
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#283B7C] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1e2e66]"
          >
            <Plus size={18} />
            Add client
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </p>
      )}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/[0.05]">
        <div className="flex items-center gap-3 bg-gradient-to-r from-[#171923] via-[#202236] to-[#26233d] px-4 py-4 sm:px-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-200/15 text-violet-200 ring-1 ring-white/10">
            <UserRound size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-white">Client directory</h2>
            <p className="text-xs text-white/60 sm:text-sm">
              {pagination ? `${pagination.totalClients} total clients` : 'Client accounts'}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-175 text-left text-sm">
            <thead className="bg-[#28283a] text-[10px] uppercase tracking-[0.14em] text-white/70 sm:text-[11px]">
              <tr>
                <th className="whitespace-nowrap px-5 py-3.5 font-semibold">Client</th>
                <th className="whitespace-nowrap px-5 py-3.5 font-semibold">Email</th>
                <th className="whitespace-nowrap px-5 py-3.5 font-semibold">Status</th>
                <th className="whitespace-nowrap px-5 py-3.5 font-semibold">Joined</th>
                {!readOnly && <th className="whitespace-nowrap px-5 py-3.5 text-right font-semibold">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-12 text-center text-slate-500">Loading clients…</td>
                </tr>
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-12 text-center text-slate-500">
                    No clients found. Add a client to get started.
                  </td>
                </tr>
              ) : clients.map((client) => (
                <tr key={client.id} className="transition-colors hover:bg-violet-50/60">
                  <td className="px-5 py-4 font-medium text-[#17243B]">{client.fullName}</td>
                  <td className="px-5 py-4 text-slate-600">{client.email}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      client.isActive ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {client.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {client.createdAt ? new Date(client.createdAt).toLocaleDateString() : '—'}
                  </td>
                  {!readOnly && (
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(client)}
                          disabled={busyClientId === client.id}
                          aria-label={`Edit ${client.fullName}`}
                          className="rounded-xl p-2 text-slate-500 transition hover:bg-violet-100 hover:text-[#283B7C] disabled:opacity-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(client)}
                          disabled={busyClientId === client.id}
                          className="rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-[#283B7C] transition hover:bg-violet-100 disabled:opacity-50"
                        >
                          {busyClientId === client.id ? 'Saving…' : client.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(client)}
                          disabled={busyClientId === client.id}
                          aria-label={`Delete ${client.fullName}`}
                          className="rounded-xl p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#EDF0F5] px-5 py-4 text-sm">
          <p className="text-slate-500">
            Page {pagination?.currentPage || page} of {pagination?.totalPages || 1}
          </p>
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
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/40 p-3 sm:items-center sm:p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-form-title"
            className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:max-h-[calc(100dvh-2rem)] sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="client-form-title" className="text-xl font-bold text-[#17243B]">
                {editingClient ? 'Edit client' : 'Add client'}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="client-full-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Full name
                </label>
                <input
                  id="client-full-name"
                  type="text"
                  required
                  maxLength={100}
                  value={form.fullName}
                  onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#283B7C] focus:ring-2 focus:ring-[#283B7C]/10"
                />
              </div>
              <div>
                <label htmlFor="client-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <input
                  id="client-email"
                  type="email"
                  required
                  maxLength={150}
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#283B7C] focus:ring-2 focus:ring-[#283B7C]/10"
                />
              </div>
              {!editingClient && (
                <div>
                  <label htmlFor="client-password" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Password
                  </label>
                  <input
                    id="client-password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#283B7C] focus:ring-2 focus:ring-[#283B7C]/10"
                  />
                  <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>
                </div>
              )}
              {formError && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formError}
                </p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#283B7C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e2e66] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? 'Saving…' : editingClient ? 'Save changes' : 'Create client'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

    </div>
  )
}
