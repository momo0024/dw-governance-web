<template>
  <NuxtLayout>
    <NuxtPage v-slot="{ Component, route }">
      <!-- ponytail: unbounded per-route cache would leak memory over a long session; :max caps it with LRU eviction -->
      <keep-alive :max="20">
        <component :is="Component" :key="route.fullPath" />
      </keep-alive>
    </NuxtPage>
  </NuxtLayout>
</template>
