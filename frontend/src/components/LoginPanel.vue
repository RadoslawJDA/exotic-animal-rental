<template>
  <div class="card card-soft mb-4">
    <div class="card-body">
      <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
        <div>
          <h4 class="mb-1">Logowanie</h4>
          <p class="text-muted mb-0">Użytkownik widzi ofertę, admin widzi panel dodawania.</p>
        </div>
        <span v-if="user" class="badge text-bg-success">Zalogowano jako {{ user.role }}</span>
      </div>

      <form v-if="!user" class="row g-3" @submit.prevent="$emit('login', credentials)">
        <div class="col-md-4">
          <label class="form-label">Login</label>
          <input v-model="credentials.username" class="form-control" placeholder="admin albo user" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Hasło</label>
          <input v-model="credentials.password" type="password" class="form-control" />
        </div>
        <div class="col-md-4 d-flex align-items-end">
          <button class="btn btn-dark w-100" :disabled="loading">
            {{ loading ? 'Logowanie...' : 'Zaloguj' }}
          </button>
        </div>
      </form>

      <div v-else class="d-flex flex-wrap gap-2 align-items-center">
        <div class="text-muted">
          Witaj, <strong>{{ user.username }}</strong>.
        </div>
        <button class="btn btn-outline-secondary btn-sm" @click="$emit('logout')">Wyloguj</button>
      </div>

      <div class="small text-muted mt-3">
        API key jest ustawiony w aplikacji front-end i przekazywany do backendu automatycznie.
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'

defineProps({
  user: {
    type: Object,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  }
})

defineEmits(['login', 'logout'])

const credentials = reactive({
  username: 'user',
  password: 'User123!'
})
</script>
