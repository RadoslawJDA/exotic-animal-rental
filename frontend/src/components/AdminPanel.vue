<template>
  <div v-if="isAdmin" class="card card-soft mb-4">
    <div class="card-body">
      <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
        <div>
          <h4 class="mb-1">Panel admina</h4>
          <p class="text-muted mb-0">Dodawanie nowego egzotycznego zwierzęcia.</p>
        </div>
        <span class="badge text-bg-dark">Widoczne tylko dla admina</span>
      </div>

      <form class="row g-3" @submit.prevent="submit">
        <div class="col-md-4">
          <label class="form-label">Nazwa</label>
          <input v-model="form.name" class="form-control" required />
        </div>
        <div class="col-md-4">
          <label class="form-label">Gatunek</label>
          <input v-model="form.species" class="form-control" required />
        </div>
        <div class="col-md-4">
          <label class="form-label">Pochodzenie</label>
          <input v-model="form.origin" class="form-control" required />
        </div>
        <div class="col-12">
          <label class="form-label">Opis</label>
          <textarea v-model="form.description" class="form-control" rows="3" required></textarea>
        </div>
        <div class="col-md-3">
          <label class="form-label">Cena za dzień</label>
          <input v-model.number="form.daily_price" type="number" min="1" step="0.01" class="form-control" required />
        </div>
        <div class="col-md-3 d-flex align-items-end">
          <div class="form-check">
            <input id="available" v-model="form.available" class="form-check-input" type="checkbox" />
            <label for="available" class="form-check-label">Dostępny od razu</label>
          </div>
        </div>
        <div class="col-12">
          <button class="btn btn-primary" :disabled="loading">
            {{ loading ? 'Zapisywanie...' : 'Dodaj zwierzę' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'

defineProps({
  isAdmin: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['create'])

const form = reactive({
  name: '',
  species: '',
  origin: '',
  description: '',
  daily_price: 100,
  available: true
})

function submit() {
  emit('create', { ...form })
  form.name = ''
  form.species = ''
  form.origin = ''
  form.description = ''
  form.daily_price = 100
  form.available = true
}
</script>
