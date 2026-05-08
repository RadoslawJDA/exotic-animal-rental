import { reactive } from 'vue'

export const session = reactive({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token') || ''
})

export function setSession(user, token) {
  session.user = user
  session.token = token
  localStorage.setItem('user', JSON.stringify(user))
  localStorage.setItem('token', token)
}

export function clearSession() {
  session.user = null
  session.token = ''
  localStorage.removeItem('user')
  localStorage.removeItem('token')
}
