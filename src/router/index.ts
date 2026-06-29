import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import KruskalView from '../views/KruskalView.vue'
import AdvancedShortestPath from '../views/AdvancedShortestPath.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: HomeView },
    { path: '/kruskal', component: KruskalView },
    { path: '/advanced', component: AdvancedShortestPath },
  ],
})

export default router
