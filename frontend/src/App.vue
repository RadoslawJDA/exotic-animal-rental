<template>
  <div class="app-shell d-flex flex-column min-vh-100">
    <header class="site-header border-bottom bg-white sticky-top">
      <div class="container-fluid py-3 px-3 px-lg-4">
        <div class="d-flex align-items-center justify-content-between gap-3 flex-wrap">
          <RouterLink to="/animals" class="brand-link text-decoration-none">
            <div class="brand-mark">EZ</div>
            <div>
              <div class="fw-bold text-dark">Exotic Zoo Rent</div>
              <div class="small text-muted">Wypożyczalnia egzotycznych zwierząt</div>
            </div>
          </RouterLink>

          <nav class="d-flex align-items-center gap-2 gap-md-3 flex-wrap justify-content-end">
            <RouterLink class="nav-pill" to="/animals">Zwierzęta</RouterLink>
            <RouterLink v-if="!session.user" class="nav-pill" to="/login">Login</RouterLink>
            <button v-if="session.user" class="btn btn-sm btn-outline-secondary" @click="logout">
              Wyloguj
            </button>
          </nav>
        </div>
      </div>
    </header>

    <main class="flex-grow-1">
      <RouterView />
    </main>

    <footer class="site-footer mt-auto">
      <div class="container-fluid px-3 px-lg-4 py-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div class="fw-semibold">Kontakt</div>
            <div class="text-muted">kontakt@exotica-rent.pl • tel. +48 600 100 200</div>
          </div>
          <div class="text-muted">Wypożyczalnia egzotycznych zwierząt</div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { session, clearSession } from './state/session'

const router = useRouter()

function logout() {
  clearSession()
  router.push('/animals')
}
</script>
