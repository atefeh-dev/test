<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { AppRoute } from '@/core/router/names'

const { t } = useI18n()
</script>

<template>
  <main>
    <h1>{{ t('page.not_found') }}</h1>
    <RouterLink :to="{ name: AppRoute.Home }">{{ t('nav.home') }}</RouterLink>
  </main>
</template>
