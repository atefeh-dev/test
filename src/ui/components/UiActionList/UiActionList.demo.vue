<script setup lang="ts">
import { UiButton } from '../UiButton'
import UiActionList from './UiActionList.vue'
import UiActionRow from './UiActionRow.vue'
</script>

<template>
  <!-- Drawn at the Figma frame: the list is 454px wide. -->
  <UiActionList class="action-list-demo">
    <UiActionRow
      icon="stack"
      title="Explore templates"
      description="Find ready to use templates for your work."
    >
      <template #action><UiButton>Browse</UiButton></template>
    </UiActionRow>
    <UiActionRow
      icon="file-plus"
      title="Create a document"
      description="Create your first document using a template."
    >
      <template #action><UiButton>Create</UiButton></template>
    </UiActionRow>
    <UiActionRow
      icon="user-plus"
      title="Add an individual"
      description="Add someone you work with to your contacts."
    >
      <template #action><UiButton>Add</UiButton></template>
    </UiActionRow>
    <UiActionRow
      icon="building-office"
      title="Add an organization"
      description="Add a company or organization to your contacts."
    >
      <template #action><UiButton>Add</UiButton></template>
    </UiActionRow>
    <UiActionRow
      icon="receipt"
      title="Create an invoice"
      description="Prepare an invoice for your products or services."
    >
      <template #action><UiButton>Create</UiButton></template>
    </UiActionRow>
  </UiActionList>
</template>

<style lang="scss">
@use '../../styles/functions' as *;

.action-list-demo {
  inline-size: px-to-rem(454);
  max-inline-size: 100%;
}
</style>
