import { defineModule } from '@/core/module'

export default defineModule({
  id: 'dev',
  routes: {
    public: [{ path: '/_dev/ui', component: () => import('./UiPlayground.vue') }],
  },
})
