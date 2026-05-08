<template>
  <div class="scroll-list pe-2">
    <AnimalCard
      v-for="animal in animals"
      :key="animal.id"
      :animal="animal"
      :active="animal.id === selectedId"
      @select="$emit('select', $event)"
    />
    <div v-if="!animals.length" class="alert alert-light border text-center">
      Brak wyników dla tej frazy.
    </div>
  </div>
</template>

<script setup>
import AnimalCard from './AnimalCard.vue'

defineProps({
  animals: {
    type: Array,
    required: true
  },
  selectedId: {
    type: Number,
    default: null
  }
})

defineEmits(['select'])
</script>
