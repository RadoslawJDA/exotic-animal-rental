<template>
  <div class="container page-shell">
    <div class="auth-card">
      <div class="hero-panel p-4 p-lg-5">
        <div class="row g-4 align-items-center">
          <div class="col-lg-5">
            <span class="badge text-bg-primary mb-3">Nowe hasło</span>
            <h1 class="fw-bold mb-3">Ustaw nowe hasło do konta</h1>
            <p class="text-muted mb-0">
              Wpisz nowe hasło i potwierdź je.
            </p>
          </div>

          <div class="col-lg-7">
            <div class="card card-soft">
              <div class="card-body p-4">
                <form class="row g-3" @submit.prevent="resetPassword">
                  <div class="col-12">
                    <label class="form-label">Token resetujący</label>
                    <input v-model="token" class="form-control form-control-lg" />
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Nowe hasło</label>
                    <input v-model="password" type="password" class="form-control form-control-lg" />
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Powtórz hasło</label>
                    <input v-model="passwordConfirm" type="password" class="form-control form-control-lg" />
                  </div>
                  <div class="col-12 d-grid">
                    <button class="btn btn-primary btn-lg auth-btn" :disabled="loading">
                      {{ loading ? 'Zapisywanie...' : 'Zmień hasło' }}
                    </button>
                  </div>
                </form>

                <div v-if="message" class="alert mt-4" :class="messageType">{{ message }}</div>

                <RouterLink to="/login" class="btn btn-link px-0 mt-2">Wróć do logowania</RouterLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { apiLogin } from '../lib/api'

const route = useRoute()
const router = useRouter()
const token = ref('')
const password = ref('')
const passwordConfirm = ref('')
const loading = ref(false)
const message = ref('')
const messageType = ref('alert-info')

function showMessage(text, type = 'alert-info') {
  message.value = text
  messageType.value = type
}

async function resetPassword() {
  loading.value = true
  try {
    const data = await apiLogin('/api/auth/reset-password', {
      token: token.value,
      password: password.value,
      passwordConfirm: passwordConfirm.value
    })
    showMessage(data.message, 'alert-success')
    setTimeout(() => router.push('/login'), 900)
  } catch (error) {
    showMessage(error.message, 'alert-danger')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  token.value = String(route.query.token || '')
})
</script>
