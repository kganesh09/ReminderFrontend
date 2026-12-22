
import { useEffect, useState } from 'react'
import { getClientDashboard } from '../../api/dashboard'
import { getMyProfile } from '../../api/clients'
import { useAuth } from '../../context/AuthContext'

const formatDate = (date) => date ? new Date(`${date}T00:00:00`).toLocaleDateString() : '—'

export default function ClientDashboard() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dashboard, setDashboard] = useState(null)
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      try {
        const client = await getMyProfile()
        if (active) setProfile(client)
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || requestError.message || 'Failed to load your profile.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    const loadDashboard = async () => {
      try {
        const data = await getClientDashboard()
        if (active) setDashboard(data)
      } catch (requestError) {
        if (active) {
          setDashboardError(requestError.response?.data?.message || requestError.message || 'Failed to load dashboard.')
        }
      } finally {
        if (active) setDashboardLoading(false)
      }
    }

    loadDashboard()
    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold">
        Welcome, {profile?.fullName || user?.name || 'Client'}!
      </h1>

      <p className="text-slate-500 mt-2">
        Here is your personal reminder dashboard.
      </p>

      {error && (
        <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {dashboardError && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {dashboardError}
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total reminders', value: dashboard?.reminders.total },
          { label: 'Pending', value: dashboard?.reminders.pending },
          { label: 'Completed', value: dashboard?.reminders.completed },
        ].map((stat) => (
          <section key={stat.label} className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold text-[#17243B]">
              {dashboardLoading ? '…' : stat.value ?? '—'}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-white p-6">
          <h2 className="text-lg font-semibold">My profile</h2>
          {loading ? (
            <p className="mt-4 text-slate-500">Loading profile…</p>
          ) : profile ? (
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Full name</dt>
                <dd className="mt-1 font-medium text-slate-800">{profile.fullName}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Email</dt>
                <dd className="mt-1 font-medium text-slate-800">{profile.email}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Member since</dt>
                <dd className="mt-1 font-medium text-slate-800">
                  {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}
                </dd>
              </div>
            </dl>
          ) : null}
        </section>

        <section className="rounded-xl border bg-white p-6">
          <h2 className="text-lg font-semibold">Your Schedule</h2>
          {dashboardLoading ? (
            <p className="mt-4 text-slate-500">Loading upcoming reminders…</p>
          ) : dashboard?.upcomingReminders?.length ? (
            <div className="mt-4 space-y-3">
              {dashboard.upcomingReminders.map((reminder) => (
                <div key={reminder.id} className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-800">{reminder.eventName}</p>
                      <p className="mt-1 text-sm text-slate-500">{reminder.eventType || 'Reminder'}</p>
                    </div>
                    <span className="shrink-0 text-sm font-medium text-[#283B7C]">
                      {formatDate(reminder.eventDate)}
                    </span>
                  </div>
                  {reminder.productsToPromote && (
                    <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">{reminder.productsToPromote}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-slate-500">No upcoming reminders.</p>
          )}
        </section>
      </div>
    </div>
  )
}
