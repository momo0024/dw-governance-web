<template>
  <header class="app-header">
    <div class="header-left">
      <el-icon class="collapse-btn" :size="16" @click="$emit('toggle-sidebar')">
        <PanelLeftClose />
      </el-icon>
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/dashboard' }">概览</el-breadcrumb-item>
        <el-breadcrumb-item v-if="currentCrumb">{{ currentCrumb }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="header-right">
      <div class="access-badge">
        <el-icon :size="14" color="#10b981"><Shield /></el-icon>
        <span>{{ accessLevelLabel }}</span>
      </div>

      <el-divider direction="vertical" style="height: 20px; margin: 0 8px;" />

      <el-dropdown trigger="click">
        <div class="user-info">
          <el-avatar :size="26" class="user-avatar">
            {{ authStore.user?.name?.charAt(0) }}
          </el-avatar>
          <span class="user-name">{{ authStore.user?.name }}</span>
          <el-icon :size="12" color="#aab4c8"><ChevronDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item disabled>
              <span style="font-size: 12px; color: var(--text-secondary);">
                {{ authStore.user?.dept }} · {{ authStore.user?.employeeId }}
              </span>
            </el-dropdown-item>
            <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup>
import { PanelLeftClose, ChevronDown, Shield } from 'lucide-vue-next'

defineEmits(['toggle-sidebar'])

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

const breadcrumbMap = {
  '/dashboard': null,
  '/dashboard/catalog': '数据目录',
  '/dashboard/datasources': '数据源',
  '/dashboard/ai': 'AI 分析',
  '/dashboard/settings/ai': 'AI 设置'
}

const currentCrumb = computed(() => {
  if (route.path.startsWith('/dashboard/catalog/') && route.params.id) {
    return '资产详情'
  }
  return breadcrumbMap[route.path] ?? null
})

const accessLevelLabel = computed(() => {
  const levelMap = { 3: '高级权限', 2: '标准权限', 1: '基础权限' }
  return levelMap[authStore.user?.accessLevel] || '基础权限'
})

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 99;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-height);
  padding: 0 20px;
  background: var(--card-bg);
  border-bottom: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.collapse-btn {
  cursor: pointer;
  color: var(--text-secondary);
  transition: color 0.2s;
  padding: 4px;
  border-radius: 4px;
}

.collapse-btn:hover {
  color: var(--primary);
  background: var(--primary-light);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.access-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 11px;
  color: #16a34a;
  font-weight: 500;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background 0.2s;
}

.user-info:hover { background: var(--bg); }

.user-avatar {
  background: var(--primary);
  font-size: 12px;
  font-weight: 600;
}

.user-name {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
}
</style>
