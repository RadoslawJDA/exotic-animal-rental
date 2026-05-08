<template>
  <div class="container-fluid page-shell px-3 px-lg-4">
    <section class="hero-panel p-4 p-lg-5 mb-4">
      <div class="d-flex flex-wrap align-items-end justify-content-between gap-3">
        <div class="me-auto">
          <span class="badge text-bg-primary mb-3">Oferta zwierząt</span>
          <h1 class="fw-bold mb-2">Egzotyczne zwierzęta do wypożyczenia</h1>
          <p class="text-muted mb-0">Przewijaj listę, szukaj po nazwie i wchodź w szczegóły każdego zwierzęcia.</p>
        </div>
        <div class="text-md-end small-note">
          <div class="fw-semibold">Dostępność</div>
          <div>Zwierzęta wypożyczone są oznaczone ciemniejszym kafelkiem i trafiają na koniec listy.</div>
        </div>
      </div>
    </section>

    <section class="filter-shell p-3 p-lg-4 mb-4">
      <div class="row g-3 align-items-end">
        <div class="col-lg-10">
          <label class="form-label fw-semibold">Szukaj zwierzęcia</label>
          <input
            v-model="search"
            type="text"
            class="form-control form-control-lg"
            placeholder="Wpisz nazwę, gatunek, pochodzenie albo opis..."
          />
        </div>
        <div class="col-lg-2">
          <button class="btn btn-outline-primary w-100" @click="loadAnimals">Odśwież</button>
        </div>
      </div>
    </section>

    <section>
      <div v-if="message" class="alert mb-4" :class="messageType">{{ message }}</div>
      <div class="d-flex align-items-center justify-content-between mb-3">
        <h2 class="h4 mb-0 fw-bold">Zwierzęta</h2>
        <span class="badge text-bg-dark">{{ animals.length }}</span>
      </div>

      <div class="animal-grid">
        <AnimalCard v-for="animal in animals" :key="animal.id" :animal="animal" />
      </div>

      <div v-if="!animals.length" class="alert alert-light border mt-4">
        Brak wyników.
      </div>
    </section>

    <section v-if="session.user?.role === 'admin'" class="filter-shell p-4 p-lg-5 mt-4">
      <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h2 class="h4 mb-1">Dodaj nowe zwierzę</h2>
          <p class="text-muted mb-0">Widoczne tylko dla administratora.</p>
        </div>
        <span class="badge text-bg-dark">Admin</span>
      </div>

      <form class="row g-3" @submit.prevent="createAnimal">
        <div class="col-md-6">
          <label class="form-label">Nazwa</label>
          <input v-model="newAnimal.name" class="form-control" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Gatunek</label>
          <input v-model="newAnimal.species" class="form-control" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Pochodzenie</label>
          <input v-model="newAnimal.origin" class="form-control" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Cena za dzień</label>
          <input v-model.number="newAnimal.daily_price" type="number" step="0.01" min="0" class="form-control" />
        </div>
        <div class="col-12">
          <label class="form-label">Opis</label>
          <textarea v-model="newAnimal.description" rows="4" class="form-control"></textarea>
        </div>
        <div class="col-md-6">
          <label class="form-label">Obrazek kafelka</label>
          <input type="file" accept="image/*" class="form-control" @change="onNewFileChange" />
        </div>
        <div class="col-md-6 d-flex align-items-end">
          <div class="form-check">
            <input id="new-animal-available" v-model="newAnimal.available" class="form-check-input" type="checkbox" />
            <label class="form-check-label" for="new-animal-available">Dostępny do wypożyczenia</label>
          </div>
        </div>
        <div class="col-12 d-grid d-md-flex justify-content-md-end">
          <button class="btn btn-primary" :disabled="newAnimalLoading">
            {{ newAnimalLoading ? 'Dodawanie...' : 'Dodaj zwierzę' }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import AnimalCard from '../components/AnimalCard.vue'
import { apiRequest } from '../lib/api'
import { session } from '../state/session'

const animals = ref([])
const search = ref('')
const newAnimalLoading = ref(false)
const newAnimalImage = ref(undefined)
const message = ref('')
const messageType = ref('alert-info')
const newAnimal = reactive({
  name: '',
  species: '',
  origin: '',
  description: '',
  daily_price: 0,
  available: true
})

function sortAnimals(rows) {
  return [...rows].sort((a, b) => {
    const availabilityDiff = Number(b.available) - Number(a.available)
    if (availabilityDiff !== 0) return availabilityDiff
    return String(a.name).localeCompare(String(b.name), 'pl')
  })
}

async function loadAnimals() {
  const params = new URLSearchParams()
  if (search.value.trim()) {
    params.set('search', search.value.trim())
  }
  const rows = await apiRequest(`/api/animals${params.toString() ? `?${params.toString()}` : ''}`)
  animals.value = sortAnimals(rows)
}

function onNewFileChange(event) {
  const file = event.target.files?.[0]
  if (!file) {
    newAnimalImage.value = undefined
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    newAnimalImage.value = reader.result
  }
  reader.readAsDataURL(file)
}

async function createAnimal() {
  newAnimalLoading.value = true
  try {
    const payload = {
      ...newAnimal,
      daily_price: Number(newAnimal.daily_price)
    }

    if (newAnimalImage.value !== undefined) {
      payload.image_data = newAnimalImage.value
    }

    await apiRequest('/api/animals', {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    Object.assign(newAnimal, {
      name: '',
      species: '',
      origin: '',
      description: '',
      daily_price: 0,
      available: true
    })
    newAnimalImage.value = undefined
    message.value = 'Dodano nowe zwierzę.'
    messageType.value = 'alert-success'
    await loadAnimals()
  } catch (error) {
    message.value = error.message
    messageType.value = 'alert-danger'
  } finally {
    newAnimalLoading.value = false
  }
}

watch(search, () => {
  loadAnimals().catch(() => {
    animals.value = []
  })
})

onMounted(() => {
  loadAnimals().catch(() => {
    animals.value = []
  })
})
</script>
