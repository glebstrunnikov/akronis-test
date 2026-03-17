import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import DealsPage from '../pages/DealsPage.vue'
import LoginPage from '../pages/LoginPage.vue'
import DealDetails from '../pages/DealDetails.vue'
import NotFound from '../pages/NotFound.vue'
import { useMainStore } from '../store/main'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        {
          path: '/deals',
          name: 'deals',
          component: DealsPage,
          meta: { lang: '' },
        },
        {
          path: '/login',
          name: 'login',
          component: LoginPage,
          meta: { lang: '' },
        },
        {
          path: '/deal/:dealId',
          name: 'deal-detail',
          component: DealDetails,
          meta: { lang: '' },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFound,
    },
  ],
})

router.beforeEach((to) => {
  const auth = useMainStore()
  if (!auth.user && to.name !== 'login') {
    return { name: 'login' }
  }

  if (auth.user && (to.name === 'login' || to.path === '/')) {
    return { name: 'deals' }
  }
})

export default router
