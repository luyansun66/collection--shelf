import { createRouter, createWebHistory } from 'vue-router';
import HeroPage from '../views/HeroPage.vue';
import SkillsPage from '../views/SkillsPage.vue';

const routes = [
  {
    path: '/',
    name: 'Hero',
    component: HeroPage
  },
  {
    path: '/skills',
    name: 'Skills',
    component: SkillsPage
  }
];

const router = createRouter({
  history: createWebHistory('/book-excerpts/'),
  routes
});

export default router;
