import api from './axios'

function requireSuccess(data, fallback) {
  if (!data.success) {
    throw new Error(data.message || fallback)
  }

  return data
}

function normalizeReminder(reminder) {
  return {
    ...reminder,
    date: reminder.date || reminder.eventDate || '',
    eventDate: reminder.date || reminder.eventDate || '',
    eventName: reminder.workDescription || reminder.eventName || '',
    startDate: reminder.startDate || reminder.suggestedAdStart || '',
    workDescription: reminder.workDescription || reminder.eventName || '',
    postOnSocialMedia: reminder.postOnSocialMedia || false,
    workType: reminder.workType || '',
    completedBy: reminder.completedBy || null,
  }
}

function toReminderPayload(reminder) {
  return {
    clientId: reminder.clientId,
    date: reminder.date || reminder.eventDate,
    workDescription: reminder.workDescription || reminder.eventName,
    postOnSocialMedia: reminder.postOnSocialMedia,
    workType: reminder.workType,
  }
}

export async function getReminders({ page = 1, limit = 10, status, clientId } = {}) {
  const { data } = await api.get('/reminders', {
    params: {
      page,
      limit,
      ...(status ? { status } : {}),
      ...(clientId ? { clientId } : {}),
    },
  })

  if (!data.success || !Array.isArray(data.data) || !data.pagination) {
    throw new Error(data.message || 'Invalid reminders response')
  }

  return {
    reminders: data.data.map(normalizeReminder),
    pagination: data.pagination,
  }
}

export async function getMyReminders() {
  const { data } = await api.get('/reminders/my')
  requireSuccess(data, 'Failed to load your reminders')

  if (!Array.isArray(data.data)) {
    throw new Error('Invalid reminders response')
  }

  return data.data.map(normalizeReminder)
}

export async function getReminder(id) {
  const { data } = await api.get(`/reminders/${id}`)
  requireSuccess(data, 'Failed to load reminder')

  if (!data.data) {
    throw new Error('Invalid reminder response')
  }

  return normalizeReminder(data.data)
}

export async function createReminder(reminder) {
  const { data } = await api.post('/reminders', toReminderPayload(reminder))
  return requireSuccess(data, 'Failed to create reminder')
}

export async function updateReminder(id, reminder) {
  const { data } = await api.put(`/reminders/${id}`, toReminderPayload(reminder))
  return requireSuccess(data, 'Failed to update reminder')
}

export async function updateReminderStatus(id, status) {
  const { data } = await api.patch(`/reminders/${id}/status`, { status })
  return requireSuccess(data, 'Failed to update reminder status')
}

export async function deleteReminder(id) {
  const { data } = await api.delete(`/reminders/${id}`)
  return requireSuccess(data, 'Failed to delete reminder')
}
