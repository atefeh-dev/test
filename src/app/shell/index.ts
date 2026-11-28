import { AppRoute } from '@/core/router/names'
import { defineModule } from '@/core/module'

export const shellModule = defineModule({
  id: 'shell',
  areas: {
    public: { path: '', flat: true },
    panel: { path: '/', component: () => import('./PanelLayout.vue') },
  },
  routes: {
    panel: [{ path: '', name: AppRoute.Home, component: () => import('./HomeView.vue') }],
    public: [
      {
        path: '/:pathMatch(.*)*',
        name: AppRoute.NotFound,
        component: () => import('./NotFoundView.vue'),
      },
    ],
  },
})
