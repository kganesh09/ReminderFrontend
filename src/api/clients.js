import api from './axios'

function requireSuccess(data, fallback) {
  if (!data.success) {
    throw new Error(data.message || fallback)
  }

  return data
}

export async function getClients(page = 1, limit = 10) {
  const { data } = await api.get('/clients', {
    params: { page, limit },
  })

  if (!data.success || !Array.isArray(data.clients) || !data.pagination) {
    throw new Error(data.message || 'Invalid clients response')
  }

  return data
}

export async function createClient(client) {
  const { data } = await api.post('/clients', client)
  return requireSuccess(data, 'Failed to create client')
}

export async function getClient(id) {
  const { data } = await api.get(`/clients/${id}`)

  if (!data.success || !data.client) {
    throw new Error(data.message || 'Invalid client response')
  }

  return data.client
}

export async function updateClient(id, client) {
  const { data } = await api.put(`/clients/${id}`, client)
  return requireSuccess(data, 'Failed to update client')
}

export async function updateClientStatus(id, isActive) {
  const { data } = await api.patch(`/clients/${id}/status`, { isActive })
  return requireSuccess(data, 'Failed to update client status')
}

export async function deleteClient(id) {
  const { data } = await api.delete(`/clients/${id}`)
  return requireSuccess(data, 'Failed to delete client')
}

export async function getMyProfile() {
  const { data } = await api.get('/clients/profile/me')

  if (!data.success || !data.client) {
    throw new Error(data.message || 'Invalid client profile response')
  }

  return data.client
}
