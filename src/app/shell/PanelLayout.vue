<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useNavigation } from '@/core/module'

const { t } = useI18n()
const router = useRouter()
const main = useNavigation('main')
const admin = useNavigation('admin')
const account = useNavigation('account')
const groups = computed(() =>
  [main.value, admin.value, account.value].filter((items) => items.length > 0),
)
const caption = (item: { label?: string; text?: string }) => item.text ?? t(item.label ?? '')
</script>

<template>
  <header>
    <nav v-for="(items, index) in groups" :key="index">
      <template v-for="item in items" :key="item.id">
        <RouterLink v-if="item.to" :to="item.to">{{ caption(item) }}</RouterLink>
        <button v-else type="button" @click="item.action?.({ router })">{{ caption(item) }}</button>
      </template>
    </nav>
  </header>

  <main>
    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.fullPath" />
    </RouterView>
  </main>
</template>
