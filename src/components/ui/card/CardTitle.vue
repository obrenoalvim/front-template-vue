<script setup lang="ts">
withDefaults(defineProps<{ as?: 'h1' | 'h2' | 'h3' }>(), { as: 'h2' })
</script>

<template>
  <component :is="as" class="font-semibold leading-none tracking-tight">
    <slot />
  </component>
</template>
