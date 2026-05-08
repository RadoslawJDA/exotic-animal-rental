<template>
  <div class="container page-shell">
    <div class="auth-card">
      <div class="hero-panel p-4 p-lg-5">
        <div class="row g-4 align-items-center">
          <div class="col-lg-5">
            <span class="badge text-bg-primary mb-3">Panel logowania</span>
            <h1 class="fw-bold mb-3">Zaloguj się, zarejestruj konto albo odzyskaj hasło</h1>
            <p class="text-muted mb-0">
              Po zalogowaniu możesz wypożyczać zwierzęta. Admin ma dodatkowy panel edycji.
            </p>
            <div class="mt-4 small-note">
              Konto testowe: <strong>user / User123!</strong><br />
              Admin: <strong>admin / Admin123!</strong>
            </div>
          </div>

          <div class="col-lg-7">
            <div class="card card-soft">
              <div class="card-body p-4">
                <div class="d-flex flex-wrap gap-2 mb-4">
                  <button class="btn btn-sm" :class="tab === 'login' ? 'btn-dark' : 'btn-outline-dark'" @click="tab = 'login'">Logowanie</button>
                  <button class="btn btn-sm" :class="tab === 'register' ? 'btn-dark' : 'btn-outline-dark'" @click="tab = 'register'">Rejestracja</button>
                  <RouterLink class="btn btn-sm btn-outline-primary" to="/forgot-password">Odzyskaj hasło</RouterLink>
                </div>

                <form v-if="tab === 'login'" @submit.prevent="login" class="row g-3">
                  <div class="col-12">
                    <label class="form-label">Login lub e-mail</label>
                    <input v-model="loginForm.identifier" class="form-control form-control-lg" />
                  </div>
                  <div class="col-12">
                    <label class="form-label">Hasło</label>
                    <input v-model="loginForm.password" type="password" class="form-control form-control-lg" />
                  </div>
                  <div class="col-12 d-grid">
                    <button class="btn btn-dark btn-lg auth-btn" :disabled="loading">
                      {{ loading ? 'Logowanie...' : 'Zaloguj' }}
                    </button>
                  </div>
                </form>

                <form v-else @submit.prevent="register" class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label">Login</label>
                    <input v-model="registerForm.username" class="form-control form-control-lg" />
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">E-mail</label>
                    <input v-model="registerForm.email" type="email" class="form-control form-control-lg" />
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Hasło</label>
                    <input v-model="registerForm.password" type="password" class="form-control form-control-lg" />
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Powtórz hasło</label>
                    <input v-model="registerForm.passwordConfirm" type="password" class="form-control form-control-lg" />
                  </div>
                  <div class="col-12 d-grid">
                    <button class="btn btn-primary btn-lg auth-btn" :disabled="loading">
                      {{ loading ? 'Tworzenie...' : 'Utwórz konto' }}
                    </button>
                  </div>
                </form>

                <div class="my-4 text-center small-note">albo zaloguj przez</div>

                <div class="d-grid gap-2">
                  <button class="btn btn-outline-danger auth-btn" @click="oauth('google')" :disabled="loading">
                    Google
                  </button>
                  <button class="btn btn-outline-primary auth-btn" @click="oauth('facebook')" :disabled="loading">
                    Facebook
                  </button>
                </div>

                <div v-if="message" class="alert mt-4" :class="messageType">
                  <div>{{ message }}</div>
                  <a v-if="demoLink" :href="demoLink" class="alert-link" target="_blank" rel="noreferrer">{{ demoLink }}</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { apiLogin } from '../lib/api'
import { setSession } from '../state/session'

const router = useRouter()
const tab = ref('login')
const loading = ref(false)
const message = ref('')
const messageType = ref('alert-info')
const demoLink = ref('')

const loginForm = ref({
  identifier: 'user',
  password: 'User123!'
})

const registerForm = ref({
  username: '',
  email: '',
  password: '',
  passwordConfirm: ''
})

function showMessage(text, type = 'alert-info', link = '') {
  message.value = text
  messageType.value = type
  demoLink.value = link
}

async function login() {
  loading.value = true
  try {
    const data = await apiLogin('/api/auth/login', loginForm.value)
    setSession(data.user, data.token)
    showMessage(`Zalogowano jako ${data.user.username}.`, 'alert-success')
    router.push('/animals')
  } catch (error) {
    showMessage(error.message, 'alert-danger')
  } finally {
    loading.value = false
  }
}

async function register() {
  loading.value = true
  try {
    const data = await apiLogin('/api/auth/register', registerForm.value)
    setSession(data.user, data.token)
    showMessage(`Konto utworzone: ${data.user.username}.`, 'alert-success')
    router.push('/animals')
  } catch (error) {
    showMessage(error.message, 'alert-danger')
  } finally {
    loading.value = false
  }
}

async function oauth(provider) {
  loading.value = true
  try {
    const data = await apiLogin(`/api/auth/oauth/${provider}`, {})
    setSession(data.user, data.token)
    showMessage(`Zalogowano przez ${provider}.`, 'alert-success')
    router.push('/animals')
  } catch (error) {
    showMessage(error.message, 'alert-danger')
  } finally {
    loading.value = false
  }
}
</script>
