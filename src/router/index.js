import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import ExampleDetail from '../views/ExampleDetail.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/example/:id',
    name: 'ExampleDetail',
    component: ExampleDetail
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

