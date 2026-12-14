<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import {
  UiActionList,
  UiActionRow,
  UiButton,
  UiMediaItem,
  UiSectionHeader,
  useLayoutSettle,
} from '@/ui'
import StartHereWelcome from '../components/StartHereWelcome.vue'
import { useStartHere } from '../composables/useStartHere'

const { t } = useI18n()
const { firstName, product, actions, videos } = useStartHere()

// The two sections sit side by side or one above the other by the page's width (see the styles).
// That switch is one frame, so the sections settle in with a soft fade. The arrangement is read
// from the grid itself, so the steps stay in the styles, in one place.
const root = ref<HTMLElement>()
const content = ref<HTMLElement>()

useLayoutSettle(root, {
  targets: () => [...(root.value?.querySelectorAll<HTMLElement>('.start-here__section') ?? [])],
  arrangement: () =>
    content.value && getComputedStyle(content.value).gridTemplateColumns.split(' ').length > 1
      ? 'columns'
      : 'stacked',
})
</script>

<template>
  <div ref="root" class="start-here">
    <div class="start-here__page">
      <StartHereWelcome
        :greeting="firstName ? t('start_here.welcome.greeting') : t('start_here.welcome.anonymous')"
        :name="firstName"
        :lead="t('start_here.welcome.lead', { product })"
      />

      <div ref="content" class="start-here__content">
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
  </div>
</template>

<style lang="scss" scoped>
@use '@/ui/styles/functions' as *;

// Figma "Welcome Start": the page fills the content area edge to edge (its own 64px by 102px of
// padding replaces the grid's safe area, so it cancels it) and stacks the welcome and the content
// 48px apart.
//
// The width the page gets is not the width of the screen: the sidebar and the submenu take 272px
// and 264px of it, or nothing when they are stacked above the page. So the page answers to its own
// width (a container query on `.start-here`), not to the screen's, and the same steps work with
// the sidebars open or closed:
//
//   wider than 1100px   the Figma layout, actions beside the videos
//   up to 1100px        one column, so nothing is squeezed between the sidebars and the edge
//   up to 640px         tighter padding, as on a tablet or a phone
//   up to 480px         each video is a card (the thumbnail over its text)
.start-here {
  container-type: inline-size;
  margin: calc(-1 * var(--ui-layout-gutter)) calc(-1 * var(--ui-layout-safe-area));
  background: var(--ui-color-bg-white);

  &__page {
    display: flex;
    flex-direction: column;
    gap: var(--ui-space-48);
    padding: var(--ui-space-64) var(--ui-space-102);
  }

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

  // The videos are always one above the other, 24px apart, as in Figma: two in a row would leave
  // each about 400px or less, which is cramped.
  &__videos {
    display: flex;
    flex-direction: column;
    gap: var(--ui-space-24);
  }
}

@container (max-width: #{px-to-rem(1100)}) {
  .start-here {
    &__page {
      padding: var(--ui-space-48);
    }

    &__content {
      grid-template-columns: minmax(0, 1fr);
      row-gap: var(--ui-space-48);
    }
  }
}

@container (max-width: #{px-to-rem(640)}) {
  .start-here {
    &__page {
      gap: var(--ui-space-32);
      padding: var(--ui-space-32) var(--ui-space-24);
    }

    &__content {
      row-gap: var(--ui-space-32);
    }
  }
}

// A 140px thumbnail beside the text leaves the text about 100px on a phone, so the video becomes a
// card: the thumbnail across the full width, with the text under it. The rules are the page's, and
// stronger than the component's, because the component cannot know the width of the page.
@container (max-width: #{px-to-rem(480)}) {
  .start-here__videos {
    :deep(.ui-media-item) {
      flex-direction: column;
      align-items: stretch;
      gap: var(--ui-space-12);
    }

    :deep(.ui-media-item__thumbnail) {
      inline-size: 100%;
      block-size: auto;
      aspect-ratio: 7 / 5;
    }
  }
}
</style>
