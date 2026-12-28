import api from './axios'

function requireSuccess(data, fallback) {
  if (!data.success) throw new Error(data.message || fallback)
  return data
}

export async function getEmployees(page = 1, limit = 10) {
  const { data } = await api.get('/employees', { params: { page, limit } })
  if (!data.success || !Array.isArray(data.employees) || !data.pagination) {
    throw new Error(data.message || 'Invalid employees response')
  }
  return data
}

export async function createEmployee(employee) {
  const { data } = await api.post('/employees', employee)
  return requireSuccess(data, 'Failed to create employee')
}

export async function getEmployee(id) {
  const { data } = await api.get(`/employees/${id}`)
  if (!data.success || !data.employee) throw new Error(data.message || 'Invalid employee response')
  return data.employee
}

export async function updateEmployee(id, employee) {
  const { data } = await api.put(`/employees/${id}`, employee)
  return requireSuccess(data, 'Failed to update employee')
}

export async function updateEmployeeStatus(id, isActive) {
  const { data } = await api.patch(`/employees/${id}/status`, { isActive })
  return requireSuccess(data, 'Failed to update employee status')
}

export async function deleteEmployee(id) {
  const { data } = await api.delete(`/employees/${id}`)
  return requireSuccess(data, 'Failed to delete employee')
}
