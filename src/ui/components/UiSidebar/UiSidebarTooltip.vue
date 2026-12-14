<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'

const props = defineProps<{
  label: string
  target: HTMLElement | null
  visible: boolean
}>()

// The pill grows out of the row's icon: it starts RAIL_OVERLAP before the icon and the label
// starts ICON_GAP after it. Keep in step with the row's padding (`--ui-space-4`).
const RAIL_OVERLAP = 4
const ICON_GAP = 4
const DEFAULT_ICON_SIZE = 20
const ICON_SELECTOR = '.ui-icon, .ui-avatar'
// Only a box that can scroll moves a row inside it. (`overflow: clip` never does.)
const SCROLLING = /auto|scroll|hidden/

// What the template needs to know. The position itself changes on every scroll frame, so it is not
// reactive: it is written straight to the pill (see `place`), and Vue re-renders only when the pill
// has to appear or disappear, or its icon is another size.
interface View {
  inView: boolean
  iconSize: number
}

const view = shallowRef<View>()
const pill = ref<HTMLElement | null>(null)

const rtl = computed(() =>
  Boolean(props.target && getComputedStyle(props.target).direction === 'rtl'),
)
// The pill is teleported out of the rail, so it copies the row label's type from the row. Its color
// is the icon's (`--_icon`, which a hovered part has already switched), so text and icon always match.
const TYPE_SOURCE = '.ui-sidebar-item__label, .ui-sidebar-group__label, .ui-sidebar-group__toggle'
const typography = computed(() => {
  if (!props.target) return undefined

  const color = getComputedStyle(props.target).getPropertyValue('--_icon').trim()
  const source = props.target.matches(TYPE_SOURCE)
    ? props.target
    : props.target.querySelector<HTMLElement>(TYPE_SOURCE)
  // Targets without a label (icon buttons, the avatar) get the pill's own default type.
  if (!source) return color ? { color } : undefined

  const style = getComputedStyle(source)

  return {
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
    color: color || style.color,
  }
})

// The scrolling ancestors of a row: a row scrolled out of one of them must not leave its pill
// floating. Looked up once per hover, not on every scroll event.
function scrollingAncestors(target: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = []

  for (
    let el = target.parentElement;
    el && el !== document.body && el !== document.documentElement;
    el = el.parentElement
  ) {
    if (SCROLLING.test(getComputedStyle(el).overflow)) found.push(el)
  }

  return found
}

function isInView(rect: DOMRect, clippers: HTMLElement[]): boolean {
  const y = rect.top + rect.height / 2
  let top = 0
  let bottom = window.innerHeight

  for (const el of clippers) {
    const box = el.getBoundingClientRect()
    top = Math.max(top, box.top)
    bottom = Math.min(bottom, box.bottom)
  }

  return y >= top && y <= bottom
}

// The pill is placed in page coordinates (`position: absolute` under a static <body>), so it
// scrolls with the page on its own, in step with the row, with no script in the way. Only a scroll
// inside a container (the rail, the panel) moves a row without moving the page, and only that is
// followed here.
// `origin` is where the pill was put with `top` and `left`, which cost a layout. Scrolling then only
// moves it with `translate`, which does not: the browser just moves the pill.
let origin = { top: 0, left: 0 }
let box = { top: 0, left: 0 }
// A leaving pill is no longer rendered by Vue, so it is followed through its fade too.
let leaving: HTMLElement | null = null
let stopTracking: (() => void) | undefined

function place(el: HTMLElement | null) {
  if (!el) return

  el.style.top = `${origin.top}px`
  el.style.left = `${origin.left}px`
  shift(el)
}

function shift(el: HTMLElement | null) {
  if (el) el.style.translate = `${box.left - origin.left}px ${box.top - origin.top}px`
}

function setView(next: View) {
  const prev = view.value

  if (!prev || prev.inView !== next.inView || prev.iconSize !== next.iconSize) view.value = next
}

function track(target: HTMLElement) {
  stopTracking?.()

  const clippers = scrollingAncestors(target)
  let pageTop = NaN
  let pageLeft = NaN

  // Everything: where the pill goes, the icon it grows from, and whether the row can be seen.
  const measureAll = () => {
    const rect = target.getBoundingClientRect()
    const iconRect = target.querySelector<HTMLElement>(ICON_SELECTOR)?.getBoundingClientRect()
    const iconStart = iconRect?.left ?? rect.left
    const iconEnd = iconRect?.right ?? rect.right
    const inView = isInView(rect, clippers)

    pageTop = rect.top + window.scrollY
    pageLeft = rect.left + window.scrollX
    setView({ inView, iconSize: iconRect?.width ?? DEFAULT_ICON_SIZE })
    // Out of its scroll area the pill stays where it last was while it fades out.
    if (!inView) return

    box = {
      top: pageTop + rect.height / 2,
      left: (rtl.value ? iconEnd + RAIL_OVERLAP : iconStart - RAIL_OVERLAP) + window.scrollX,
    }
    origin = box
    place(pill.value ?? leaving)
  }

  // A scroll: one rect read, and nothing more unless the row moved on the page. That is not the
  // case when the page itself scrolls, or when something unrelated to the row does.
  const onScroll = (event: Event) => {
    if (event.target instanceof Node && !event.target.contains(target)) return

    const rect = target.getBoundingClientRect()
    const top = rect.top + window.scrollY
    const left = rect.left + window.scrollX

    if (top === pageTop && left === pageLeft) return

    const inView = isInView(rect, clippers)

    setView({ inView, iconSize: view.value?.iconSize ?? DEFAULT_ICON_SIZE })
    if (!inView) return

    box = { top: box.top + top - pageTop, left: box.left + left - pageLeft }
    pageTop = top
    pageLeft = left
    shift(pill.value ?? leaving)
  }

  measureAll()
  window.addEventListener('scroll', onScroll, { capture: true, passive: true })
  window.addEventListener('resize', measureAll, { passive: true })
  stopTracking = () => {
    window.removeEventListener('scroll', onScroll, { capture: true })
    window.removeEventListener('resize', measureAll)
    stopTracking = undefined
  }
}

watch(
  () => [props.visible, props.target] as const,
  ([visible, target]) => {
    if (visible && target) track(target)
    // Nothing on screen to follow. A pill that is about to leave keeps following until it is gone.
    else if (!pill.value && !leaving) stopTracking?.()
  },
  // Sync, so the view is ready by the time the pill renders.
  { immediate: true, flush: 'sync' },
)

// A pill that has just been rendered is put in place before it is painted.
watch(pill, (el) => place(el), { flush: 'post' })

function onBeforeLeave(el: Element) {
  leaving = el as HTMLElement
}

function onAfterLeave() {
  leaving = null
  if (!props.visible || !props.target) stopTracking?.()
}

onBeforeUnmount(() => stopTracking?.())

const shown = computed(() =>
  Boolean(props.visible && props.label && props.target && view.value?.inView),
)

const labelOffset = computed(() => ({
  '--ui-sidebar-tooltip-label-offset': `${RAIL_OVERLAP + (view.value?.iconSize ?? DEFAULT_ICON_SIZE) + ICON_GAP}px`,
}))
</script>

<template>
  <Teleport to="body">
    <Transition name="ui-sidebar-pill" @before-leave="onBeforeLeave" @after-leave="onAfterLeave">
      <span
        v-if="shown"
        ref="pill"
        class="ui-sidebar-tooltip"
        :class="{ 'ui-sidebar-tooltip--rtl': rtl }"
        :style="[labelOffset, typography]"
        aria-hidden="true"
      >
        <span class="ui-sidebar-tooltip__label">{{ label }}</span>
      </span>
    </Transition>
  </Teleport>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  .ui-sidebar-tooltip {
    // In page coordinates under a static <body>: it scrolls with the page, in step with its row.
    position: absolute;
    z-index: 1000;
    display: flex;
    align-items: center;
    inline-size: max-content;
    max-inline-size: min(
      var(--ui-layout-sidebar-label-max-width),
      calc(100vw - 2 * var(--ui-space-16))
    );
    min-block-size: var(--ui-layout-sidebar-row-height);
    // The icon's side is the label offset. The text's side is as far from its edge as the icon's
    // drawn glyph is from the pill's edge: the 4px overlap plus the ~3px built into the glyph.
    --_text-edge: var(--ui-space-7);

    padding: var(--ui-space-4) var(--_text-edge) var(--ui-space-4)
      var(--ui-sidebar-tooltip-label-offset);
    transform: translateY(-50%);
    border-radius: var(--ui-radius-8);
    background: var(--ui-color-bg-soft);
    color: var(--ui-color-text-sub);
    pointer-events: none;
    white-space: nowrap;
    @include typography.text('label-x-small');
    clip-path: inset(0 0 0 0 round var(--ui-radius-8));

    &__label {
      opacity: 1;
      transition: opacity var(--ui-motion-duration-fast) ease-out 45ms;
    }

    &--rtl {
      padding: var(--ui-space-4) var(--ui-sidebar-tooltip-label-offset) var(--ui-space-4)
        var(--_text-edge);
      transform: translate(-100%, -50%);
    }
  }

  .ui-sidebar-pill-enter-active,
  .ui-sidebar-pill-leave-active {
    transition:
      clip-path 260ms cubic-bezier(0.16, 1, 0.3, 1),
      opacity 180ms ease-out;
  }

  .ui-sidebar-pill-enter-from,
  .ui-sidebar-pill-leave-to {
    opacity: 0;
    clip-path: inset(0 100% 0 var(--ui-sidebar-tooltip-label-offset) round var(--ui-radius-8));
  }

  .ui-sidebar-pill-enter-from .ui-sidebar-tooltip__label,
  .ui-sidebar-pill-leave-to .ui-sidebar-tooltip__label {
    opacity: 0;
    transition-delay: 0ms;
  }

  .ui-sidebar-tooltip--rtl.ui-sidebar-pill-enter-from,
  .ui-sidebar-tooltip--rtl.ui-sidebar-pill-leave-to {
    clip-path: inset(0 var(--ui-sidebar-tooltip-label-offset) 0 100% round var(--ui-radius-8));
  }

  .ui-sidebar-item--hover-pill > .ui-icon,
  .ui-sidebar-item--hover-pill > .ui-avatar,
  // Any other trigger marks itself with `data-ui-sidebar-pill-host` while its pill is shown.
  [data-ui-sidebar-pill-host] > .ui-icon,
  [data-ui-sidebar-pill-host] > .ui-avatar,
  .ui-sidebar-group__toggle--hover-pill > .ui-icon {
    position: relative;
    z-index: 1001;
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-pill-enter-active,
    .ui-sidebar-pill-leave-active,
    .ui-sidebar-tooltip,
    .ui-sidebar-tooltip__label {
      transition-duration: var(--ui-motion-duration-reduced);
      transition-delay: 0ms;
    }
  }
}
</style>
