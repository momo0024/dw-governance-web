<script setup>
definePageMeta({ middleware: 'auth' })

await navigateTo('/dashboard', { replace: true })
</script>

<template>
  <div />
</template>
