import { createRouter, createWebHistory } from 'vue-router'
import AnimalsView from './views/AnimalsView.vue'
import AnimalView from './views/AnimalView.vue'
import LoginView from './views/LoginView.vue'
import ForgotPasswordView from './views/ForgotPasswordView.vue'
import ResetPasswordView from './views/ResetPasswordView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/animals' },
    { path: '/login', component: LoginView },
    { path: '/forgot-password', component: ForgotPasswordView },
    { path: '/reset-password', component: ResetPasswordView },
    { path: '/animals', component: AnimalsView },
    { path: '/animal/:id', component: AnimalView, props: true }
  ]
})

export default router
