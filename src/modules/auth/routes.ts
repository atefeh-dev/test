import type { RouteRecordRaw } from 'vue-router'
import { AuthRoute } from './names'
import { useAuthStore } from './store'

const requirePendingProfile: RouteRecordRaw['beforeEnter'] = () =>
  useAuthStore().pending ? true : { name: AuthRoute.Login }

export const publicRoutes: RouteRecordRaw[] = [
  {
    path: '/auth',
    component: () => import('./layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        name: AuthRoute.Login,
        component: () => import('./views/LoginView.vue'),
        meta: { guestOnly: true },
      },
      {
        path: 'register',
        name: AuthRoute.Register,
        component: () => import('./views/RegisterView.vue'),
        meta: { guestOnly: true },
      },
      {
        path: 'recovery',
        name: AuthRoute.Recovery,
        component: () => import('./views/RecoveryView.vue'),
        meta: { guestOnly: true },
      },
      {
        path: 'complete-profile',
        name: AuthRoute.CompleteProfile,
        component: () => import('./views/CompleteProfileView.vue'),
        beforeEnter: requirePendingProfile,
      },
      {
        path: 'invitation',
        name: AuthRoute.Invitation,
        component: () => import('./views/InvitationView.vue'),
      },
      {
        path: 'social/google/callback',
        name: AuthRoute.GoogleCallback,
        component: () => import('./views/GoogleCallbackView.vue'),
      },
    ],
  },
]

export const panelRoutes: RouteRecordRaw[] = [
  {
    path: 'profile',
    name: AuthRoute.Profile,
    component: () => import('./views/ProfileView.vue'),
  },
]
