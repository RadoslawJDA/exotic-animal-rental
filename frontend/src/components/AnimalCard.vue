<template>
  <RouterLink :to="`/animal/${animal.id}`" class="animal-tile" :class="{ 'animal-tile--rented': !animal.available }">
    <div class="animal-image-box">
      <img v-if="animal.image_data" :src="animal.image_data" :alt="animal.name" />
      <div v-else class="placeholder-square" aria-hidden="true"></div>
    </div>

    <div class="card-body">
      <div class="d-flex align-items-start justify-content-between gap-2">
        <h5 class="mb-2 fw-bold text-dark">{{ animal.name }}</h5>
      </div>
      <div class="price-chip">{{ Number(animal.daily_price).toFixed(2) }} zł / dzień</div>
    </div>
  </RouterLink>
</template>

<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  animal: {
    type: Object,
    required: true
  }
})
</script>
