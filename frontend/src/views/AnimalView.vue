<template>
  <div class="container-fluid page-shell px-3 px-lg-4">
    <div class="row g-4">
      <div class="col-lg-5">
        <div class="detail-figure">
          <img v-if="animal?.image_data" :src="animal.image_data" :alt="animal?.name" />
          <div v-else class="placeholder-square" aria-hidden="true"></div>
        </div>
      </div>

      <div class="col-lg-7">
        <div class="hero-panel p-4 p-lg-5 mb-4">
          <div v-if="animal">
            <div class="d-flex flex-wrap justify-content-between gap-3 align-items-start">
              <div>
                <span class="badge text-bg-primary mb-3">Szczegóły zwierzęcia</span>
                <h1 class="fw-bold mb-2">{{ animal.name }}</h1>
                <div class="text-muted">{{ animal.species }}</div>
              </div>

              <div class="text-end">
                <div class="price-chip mb-2">{{ Number(animal.daily_price).toFixed(2) }} zł / dzień</div>
                <div class="badge" :class="animal.available ? 'text-bg-success' : 'text-bg-danger'">
                  {{ animal.available ? 'Dostępny' : 'Wypożyczony' }}
                </div>
              </div>
            </div>

            <hr class="my-4" />

            <div class="row g-3">
              <div class="col-md-6">
                <div class="p-3 rounded-4 bg-light h-100">
                  <div class="small text-muted">Pochodzenie</div>
                  <div class="fw-semibold">{{ animal.origin }}</div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="p-3 rounded-4 bg-light h-100">
                  <div class="small text-muted">Cena</div>
                  <div class="fw-semibold">{{ Number(animal.daily_price).toFixed(2) }} zł / dzień</div>
                </div>
              </div>
              <div class="col-12">
                <div class="p-3 rounded-4 bg-light">
                  <div class="small text-muted mb-2">Opis</div>
                  <p class="mb-0">{{ animal.description }}</p>
                </div>
              </div>
            </div>

            <div class="d-flex flex-wrap gap-2 mt-4">
              <button
                class="btn btn-success"
                :disabled="!session.user || !animal.available || rentLoading"
                @click="rentAnimal"
              >
                {{ rentLoading ? 'Przetwarzanie...' : !session.user ? 'Zaloguj się, aby wypożyczyć' : animal.available ? 'Wypożycz' : 'Już wypożyczony' }}
              </button>
              <RouterLink to="/animals" class="btn btn-outline-secondary">Wróć do listy</RouterLink>
            </div>
          </div>

          <div v-else class="text-center text-muted py-5">
            Ładowanie danych...
          </div>
        </div>

        <div v-if="session.user?.role === 'admin' && animal" class="form-section p-4 p-lg-5">
          <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
            <div>
              <h2 class="h4 mb-1">Panel admina</h2>
              <p class="text-muted mb-0">Edytuj dane, dostępność, obrazek albo usuń zwierzę.</p>
            </div>
            <span class="badge text-bg-dark">Tylko admin</span>
          </div>

          <form class="row g-3" @submit.prevent="saveAnimal">
            <div class="col-md-6">
              <label class="form-label">Nazwa</label>
              <input v-model="form.name" class="form-control" />
            </div>
            <div class="col-md-6">
              <label class="form-label">Gatunek</label>
              <input v-model="form.species" class="form-control" />
            </div>
            <div class="col-md-6">
              <label class="form-label">Pochodzenie</label>
              <input v-model="form.origin" class="form-control" />
            </div>
            <div class="col-md-6">
              <label class="form-label">Cena za dzień</label>
              <input v-model.number="form.daily_price" type="number" step="0.01" min="0" class="form-control" />
            </div>
            <div class="col-12">
              <label class="form-label">Opis</label>
              <textarea v-model="form.description" rows="4" class="form-control"></textarea>
            </div>
            <div class="col-md-6">
              <label class="form-label">Obrazek kafelka</label>
              <input type="file" accept="image/*" class="form-control" @change="onFileChange" />
              <div class="small-note mt-2">Możesz wgrać dowolny plik graficzny.</div>
            </div>
            <div class="col-md-6 d-flex align-items-end">
              <div class="form-check">
                <input id="available" v-model="form.available" class="form-check-input" type="checkbox" />
                <label class="form-check-label" for="available">Dostępny do wypożyczenia</label>
              </div>
            </div>

            <div class="col-12 d-flex flex-wrap gap-2 mt-2">
              <button class="btn btn-primary" :disabled="adminLoading">
                {{ adminLoading ? 'Zapisywanie...' : 'Zapisz zmiany' }}
              </button>
              <button class="btn btn-outline-danger" type="button" :disabled="adminLoading" @click="removeAnimal">
                Usuń zwierzę
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div v-if="message" class="alert mt-4" :class="messageType">{{ message }}</div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { apiRequest } from '../lib/api'
import { session } from '../state/session'

const route = useRoute()
const router = useRouter()

const animal = ref(null)
const rentLoading = ref(false)
const adminLoading = ref(false)
const message = ref('')
const messageType = ref('alert-info')

const form = reactive({
  name: '',
  species: '',
  origin: '',
  description: '',
  daily_price: 0,
  available: true,
  image_data: null
})

function showMessage(text, type = 'alert-info') {
  message.value = text
  messageType.value = type
}

async function loadAnimal() {
  try {
    animal.value = await apiRequest(`/api/animals/${route.params.id}`)
    Object.assign(form, {
      name: animal.value.name,
      species: animal.value.species,
      origin: animal.value.origin,
      description: animal.value.description,
      daily_price: animal.value.daily_price,
      available: !!animal.value.available,
      image_data: animal.value.image_data || null
    })
  } catch (error) {
    showMessage(error.message, 'alert-danger')
  }
}

async function rentAnimal() {
  rentLoading.value = true
  try {
    animal.value = await apiRequest(`/api/animals/${route.params.id}/rent`, {
      method: 'PATCH'
    })
    showMessage('Zwierzę zostało wypożyczone.', 'alert-success')
    Object.assign(form, {
      available: !!animal.value.available
    })
  } catch (error) {
    showMessage(error.message, 'alert-danger')
  } finally {
    rentLoading.value = false
  }
}

function onFileChange(event) {
  const file = event.target.files?.[0]
  if (!file) {
    form.image_data = undefined
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    form.image_data = reader.result
  }
  reader.readAsDataURL(file)
}

async function saveAnimal() {
  adminLoading.value = true
  try {
    const payload = {
      name: form.name,
      species: form.species,
      origin: form.origin,
      description: form.description,
      daily_price: Number(form.daily_price),
      available: form.available
    }

    if (form.image_data !== undefined) {
      payload.image_data = form.image_data
    }

    const updated = await apiRequest(`/api/animals/${route.params.id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })
    animal.value = updated
    Object.assign(form, {
      name: updated.name,
      species: updated.species,
      origin: updated.origin,
      description: updated.description,
      daily_price: updated.daily_price,
      available: !!updated.available,
      image_data: updated.image_data || null
    })
    showMessage('Dane zwierzęcia zostały zapisane.', 'alert-success')
  } catch (error) {
    showMessage(error.message, 'alert-danger')
  } finally {
    adminLoading.value = false
  }
}

async function removeAnimal() {
  if (!confirm('Na pewno usunąć to zwierzę?')) return

  adminLoading.value = true
  try {
    await apiRequest(`/api/animals/${route.params.id}`, {
      method: 'DELETE'
    })
    showMessage('Zwierzę usunięte.', 'alert-success')
    router.push('/animals')
  } catch (error) {
    showMessage(error.message, 'alert-danger')
  } finally {
    adminLoading.value = false
  }
}

watch(
  () => route.params.id,
  () => {
    loadAnimal()
  }
)

onMounted(() => {
  loadAnimal()
})
</script>
