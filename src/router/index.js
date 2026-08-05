import { createRouter, createWebHistory } from 'vue-router';
import TodayView from '../views/TodayView.vue';
import LibraryView from '../views/LibraryView.vue';

const routes = [
  {
    path: '/',
    name: 'today',
    component: TodayView
  },
  {
    path: '/library',
    name: 'library',
    component: LibraryView
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 };
  }
});

export default router;
