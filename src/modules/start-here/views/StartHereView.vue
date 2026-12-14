<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { UiActionList, UiActionRow, UiButton, UiMediaItem, UiSectionHeader } from '@/ui'
import StartHereWelcome from '../components/StartHereWelcome.vue'
import { useStartHere } from '../composables/useStartHere'

const { t } = useI18n()
const { firstName, product, actions, videos } = useStartHere()
</script>

<template>
  <div class="start-here">
    <StartHereWelcome
      :greeting="firstName ? t('start_here.welcome.greeting') : t('start_here.welcome.anonymous')"
      :name="firstName"
      :lead="t('start_here.welcome.lead', { product })"
    />

    <div class="start-here__content">
      <section class="start-here__section" :aria-label="t('start_here.actions.title')">
        <UiSectionHeader
          :title="t('start_here.actions.title')"
          :description="t('start_here.actions.description')"
        />
        <UiActionList>
          <UiActionRow
            v-for="action in actions"
            :key="action.id"
            :icon="action.icon"
            :title="action.title"
            :description="action.description"
          >
            <template #action>
              <UiButton :as="action.to ? RouterLink : undefined" :to="action.to ?? undefined">
                {{ action.cta }}
              </UiButton>
            </template>
          </UiActionRow>
        </UiActionList>
      </section>

      <section class="start-here__section" :aria-label="t('start_here.how_to.title')">
        <UiSectionHeader
          :title="t('start_here.how_to.title')"
          :description="t('start_here.how_to.description', { product })"
        />
        <div class="start-here__videos">
          <UiMediaItem
            v-for="video in videos"
            :key="video.id"
            :image="video.image"
            :eyebrow="t('start_here.how_to.eyebrow')"
            :title="video.title"
            :description="video.description"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/ui/styles/functions' as *;

// Figma "Welcome Start": the page fills the content area edge to edge (its own 64px by 102px of
// padding replaces the grid's safe area, so it cancels it) and stacks the welcome and the content
// 48px apart.
.start-here {
  display: flex;
  flex-direction: column;
  gap: var(--ui-space-48);
  margin: calc(-1 * var(--ui-layout-gutter)) calc(-1 * var(--ui-layout-safe-area));
  padding: var(--ui-space-64) var(--ui-space-102);
  background: var(--ui-color-bg-white);

  // The actions are 454px wide, the videos take what is left after a 64px gap (446px at 1440).
  &__content {
    display: grid;
    grid-template-columns: minmax(0, px-to-rem(454)) minmax(0, 1fr);
    column-gap: var(--ui-space-64);
    align-items: start;
  }

  // A heading over its content, 24px apart.
  &__section {
    display: flex;
    flex-direction: column;
    gap: var(--ui-space-24);
    min-inline-size: 0;
  }

  &__videos {
    display: flex;
    flex-direction: column;
    gap: var(--ui-space-24);
  }
}
</style>
