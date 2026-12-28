import api from './axios'

function validateDashboard(data, role) {
  if (!data.success || !data.data?.reminders || !Array.isArray(data.data.upcomingReminders)) {
    throw new Error(data.message || `Invalid ${role} dashboard response`)
  }

  if (role === 'admin' && !data.data.clients) {
    throw new Error(data.message || 'Invalid admin dashboard response')
  }

  return {
    ...data.data,
    upcomingReminders: data.data.upcomingReminders.map((reminder) => ({
      ...reminder,
      eventName: reminder.workDescription || '',
      eventDate: reminder.date || '',
      startDate: reminder.startDate || reminder.suggestedAdStart || '',
    })),
  }
}

export async function getAdminDashboard() {
  const { data } = await api.get('/dashboard/admin')
  return validateDashboard(data, 'admin')
}

export async function getClientDashboard() {
  const { data } = await api.get('/dashboard/client')
  return validateDashboard(data, 'client')
}

export async function getEmployeeDashboard() {
  const { data } = await api.get('/dashboard/employee')
  return validateDashboard(data, 'admin')
}
