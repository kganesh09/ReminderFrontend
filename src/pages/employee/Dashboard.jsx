
import { useState, useEffect } from 'react'
import {
  Users,
  CalendarDays,
  Clock,
  CheckCircle,
  ArrowUpRight,
  Bell,
  ClipboardList,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getEmployeeDashboard } from '../../api/dashboard'

const stats = [
  { title: 'Total Clients', key: 'clients', icon: Users, bg: 'bg-[#EAE4FC]' },
  { title: 'Total Reminders', key: 'total', icon: CalendarDays, bg: 'bg-[#DDE9FF]' },
  { title: 'Pending', key: 'pending', icon: Clock, bg: 'bg-[#FBE3D5]' },
  { title: 'Completed', key: 'completed', icon: CheckCircle, bg: 'bg-[#DDF6E9]' },
]

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const [currentTime, setCurrentTime] = useState(new Date())
  const [dashboard, setDashboard] = useState(null)
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const data = await getEmployeeDashboard()
        if (active) setDashboard(data)
      } catch (err) {
        if (active) setDashboardError(err.response?.data?.message || err.message || 'Failed to load dashboard.')
      } finally {
        if (active) setDashboardLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [])

  const getStatValue = (key) => {
    if (dashboardLoading) return '…'
    if (!dashboard) return '—'
    if (key === 'clients') return dashboard.clients.total
    return dashboard.reminders[key]
  }

  const formattedDate = currentTime.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  const formattedTime = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })

  return (
    <div className="min-h-screen bg-[#F8FAFD]">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-12">
        <div>
          <h1 className="text-2xl font-bold text-[#17243B]">Overview</h1>
          <p className="text-sm text-gray-500 mt-1">{formattedDate}</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-[#32679E] text-white flex items-center justify-center font-semibold text-lg">
          {user?.name?.charAt(0)?.toUpperCase() || 'E'}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
        <h2 className="text-2xl font-bold text-[#1B2A45]">Welcome, {user?.name || 'Employee'} !</h2>
        <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm">
          <span className="text-gray-400">Current time :</span>{' '}
          <span className="font-medium text-gray-800">{formattedTime}</span>
        </div>
      </div>

      {dashboardError && (
        <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {dashboardError}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {stats.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.title} className={`${item.bg} rounded-2xl p-5 min-h-43.75 shadow-sm hover:shadow-md transition-all duration-300`}>
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-white/70 rounded-xl flex items-center justify-center">
                  <Icon size={23} className="text-[#27344A]" />
                </div>
                <div className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center">
                  <ArrowUpRight size={19} className="text-gray-800" />
                </div>
              </div>
              <p className="text-sm text-[#526174] mt-4">{item.title}</p>
              <h3 className="text-3xl font-bold text-[#17243B] mt-1">{getStatValue(item.key)}</h3>
            </div>
          )
        })}
      </div>

      <div className="bg-[#E8F5FC] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-[#17243B]">Upcoming Reminders</h3>
          <div className="w-10 h-10 bg-white/70 rounded-xl flex items-center justify-center">
            <Bell size={20} className="text-[#3267E8]" />
          </div>
        </div>

        {dashboardLoading ? (
          <p className="py-16 text-center text-sm text-gray-500">Loading upcoming reminders…</p>
        ) : dashboard?.upcomingReminders?.length ? (
          <div className="space-y-3">
            {dashboard.upcomingReminders.map((reminder) => (
              <div key={reminder.id} className="rounded-xl bg-white/80 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#26364C]">{reminder.eventName}</p>
                    <p className="mt-1 text-sm text-gray-500">
                      {reminder.client?.fullName || `Client #${reminder.clientId}`}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-medium text-[#3267E8]">
                    {new Date(`${reminder.eventDate}T00:00:00`).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex min-h-75 flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white">
              <ClipboardList size={30} className="text-gray-400" />
            </div>
            <h4 className="text-base font-semibold text-[#26364C]">No upcoming reminders.</h4>
            <p className="mt-2 max-w-xs text-sm text-gray-500">
              Pending reminders scheduled for today or later will appear here.
            </p>
          </div>
        )}
      </div>

    </div>
  )
}
