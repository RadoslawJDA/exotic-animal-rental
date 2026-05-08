import { session } from '../state/session'

const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'
const apiKey = import.meta.env.VITE_API_KEY || 'demo-key-123'

export async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
    ...(session.token ? { Authorization: `Bearer ${session.token}` } : {}),
    ...(options.headers || {})
  }

  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'Wystąpił błąd.')
  }
  return data
}

export async function apiLogin(path, payload) {
  const response = await fetch(`${apiBase}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey
    },
    body: JSON.stringify(payload)
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'Wystąpił błąd.')
  }
  return data
}
