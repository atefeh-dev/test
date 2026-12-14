<script setup lang="ts">
import UiSidebarIconButton from '../UiSidebarIconButton.vue'
import UiSidebarProfile from '../UiSidebarProfile.vue'
import avatar from './avatar.svg'

withDefaults(defineProps<{ administrator?: boolean; managementActive?: boolean }>(), {
  administrator: false,
  managementActive: false,
})
const emit = defineEmits<{ management: [] }>()
</script>

<template>
  <UiSidebarProfile
    name="MohammadAli Hariri"
    :avatar="avatar"
    label="MohammadAli Hariri, profile"
    pill="Profile"
    href="#profile"
  >
    <template #actions>
      <UiSidebarIconButton
        v-if="administrator"
        icon="gear"
        label="Administrator"
        :active="managementActive"
        @click="emit('management')"
      />
      <UiSidebarIconButton icon="sign-out" label="Exit" />
    </template>
  </UiSidebarProfile>
</template>
