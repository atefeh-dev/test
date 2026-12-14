import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProductName } from '@/core/module'
import { useAuthStore } from '@/modules/auth'
import { startHereConfig } from '../config'
import { START_HERE_ACTIONS, START_HERE_VIDEOS } from '../content'

/**
 * Everything the Start Here page shows. The content is static, so the only reactive inputs are the
 * user's name, the language (through `t`) and each action's target, which depends on the workspace.
 */
export function useStartHere() {
  const { t } = useI18n()
  const product = useProductName()
  const auth = useAuthStore()

  const firstName = computed(() => auth.user?.first_name.trim() ?? '')

  const actions = computed(() => {
    const { targets } = startHereConfig.get()

    return START_HERE_ACTIONS.map(({ id, icon }) => ({
      id,
      icon,
      title: t(`start_here.actions.${id}.title`),
      description: t(`start_here.actions.${id}.description`),
      cta: t(`start_here.actions.${id}.cta`),
      to: targets[id]?.() ?? null,
    }))
  })

  const videos = computed(() =>
    START_HERE_VIDEOS.map(({ id, image }) => ({
      id,
      image,
      title: t(`start_here.videos.${id}.title`),
      description: t(`start_here.videos.${id}.description`),
    })),
  )

  return { firstName, product, actions, videos }
}
