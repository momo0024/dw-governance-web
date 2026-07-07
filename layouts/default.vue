<template>
  <div class="app-layout">
    <AppSidebar :collapsed="sidebarCollapsed" />
    <div class="app-main" :class="{ collapsed: sidebarCollapsed }">
      <AppHeader @toggle-sidebar="sidebarCollapsed = !sidebarCollapsed" />
      <TabsBar />
      <main class="app-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
const sidebarCollapsed = ref(false)

const route = useRoute()
const tabsStore = useTabsStore()

watch(
  () => route.fullPath,
  () => {
    tabsStore.openTab({ path: route.fullPath, title: route.meta.title || route.path })
  },
  { immediate: true }
)
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background: var(--bg);
}

.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: var(--sidebar-width);
  transition: margin-left 0.25s ease;
  overflow: hidden;
}

.app-main.collapsed {
  margin-left: var(--sidebar-collapsed-width);
}

.app-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}
</style>
