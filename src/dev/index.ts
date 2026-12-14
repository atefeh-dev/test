import { defineModule } from '@/core/module'
import { installMockApi, isMockEnabled } from './mock'
import { previewModule } from './mock/preview'

const mocked = isMockEnabled()

export default defineModule({
  id: 'dev',
  routes: {
    public: [{ path: '/_dev/ui', component: () => import('./UiPlayground.vue') }],
    // The sidebar entries the design has and no module builds yet, only in the mocked app.
    ...(mocked ? previewModule.routes : {}),
  },
  navigation: mocked ? previewModule.navigation : [],
  setup() {
    if (mocked) installMockApi()
  },
})
