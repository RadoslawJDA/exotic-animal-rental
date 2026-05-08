<template>
  <div class="card card-soft h-100">
    <div class="card-body">
      <div v-if="animal">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-3">
          <div>
            <span class="hero-badge mb-3">Dane zwierzęcia</span>
            <h2 class="mb-1">{{ animal.name }}</h2>
            <p class="text-muted mb-0">{{ animal.species }}</p>
          </div>

          <span class="badge rounded-pill fs-6" :class="animal.available ? 'text-bg-success' : 'text-bg-danger'">
            <span class="status-dot" :class="animal.available ? 'status-available' : 'status-rented'"></span>
            {{ animal.available ? 'Dostępny' : 'Wypożyczony' }}
          </span>
        </div>

        <hr class="my-4" />

        <div class="row g-3">
          <div class="col-md-6">
            <div class="bg-light rounded-4 p-3 h-100">
              <div class="text-muted small">Pochodzenie</div>
              <div class="fw-semibold">{{ animal.origin }}</div>
            </div>
          </div>

          <div class="col-md-6">
            <div class="bg-light rounded-4 p-3 h-100">
              <div class="text-muted small">Cena</div>
              <div class="fw-semibold">{{ Number(animal.daily_price).toFixed(2) }} zł / dzień</div>
            </div>
          </div>

          <div class="col-12">
            <div class="bg-light rounded-4 p-3">
              <div class="text-muted small mb-2">Opis</div>
              <p class="mb-0">{{ animal.description }}</p>
            </div>
          </div>
        </div>

        <div class="d-flex flex-wrap gap-2 mt-4">
          <button
            class="btn btn-success"
            :disabled="!animal.available || loading || !loggedIn"
            @click="$emit('rent', animal)"
          >
            {{ loading ? 'Przetwarzanie...' : !loggedIn ? 'Zaloguj się' : animal.available ? 'Wypożycz' : 'Już wypożyczony' }}
          </button>
        </div>
      </div>

      <div v-else class="text-center text-muted py-5">
        Wybierz zwierzę z listy po lewej stronie.
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  animal: {
    type: Object,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  },
  loggedIn: {
    type: Boolean,
    default: false
  }
})

defineEmits(['rent'])
</script>
