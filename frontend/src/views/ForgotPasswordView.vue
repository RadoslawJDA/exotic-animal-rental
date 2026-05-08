<template>
  <div class="container page-shell">
    <div class="auth-card">
      <div class="hero-panel p-4 p-lg-5">
        <div class="row g-4 align-items-center">
          <div class="col-lg-5">
            <span class="badge text-bg-primary mb-3">Odzyskiwanie hasła</span>
            <h1 class="fw-bold mb-3">Podaj e-mail powiązany z kontem</h1>
            <p class="text-muted mb-0">
              Wyślemy link do ustawienia nowego hasła.
            </p>
          </div>

          <div class="col-lg-7">
            <div class="card card-soft">
              <div class="card-body p-4">
                <form class="row g-3" @submit.prevent="sendResetLink">
                  <div class="col-12">
                    <label class="form-label">E-mail</label>
                    <input v-model="email" type="email" class="form-control form-control-lg" placeholder="np. user@mail.pl" />
                  </div>
                  <div class="col-12 d-grid">
                    <button class="btn btn-primary btn-lg auth-btn" :disabled="loading">
                      {{ loading ? 'Wysyłanie...' : 'Wyślij link resetujący' }}
                    </button>
                  </div>
                </form>

                <div v-if="message" class="alert mt-4" :class="messageType">
                  <div>{{ message }}</div>
                  <a v-if="demoLink" :href="demoLink" class="alert-link" target="_blank" rel="noreferrer">{{ demoLink }}</a>
                </div>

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
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { apiLogin } from '../lib/api'

const email = ref('')
const loading = ref(false)
const message = ref('')
const messageType = ref('alert-info')
const demoLink = ref('')

function showMessage(text, type = 'alert-info', link = '') {
  message.value = text
  messageType.value = type
  demoLink.value = link
}

async function sendResetLink() {
  loading.value = true
  try {
    const data = await apiLogin('/api/auth/forgot-password', { email: email.value })
    showMessage(data.message, 'alert-success', data.demoLink || '')
  } catch (error) {
    showMessage(error.message, 'alert-danger')
  } finally {
    loading.value = false
  }
}
</script>
