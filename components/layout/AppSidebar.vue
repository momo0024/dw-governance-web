<template>
  <aside class="sidebar" :class="{ collapsed }">
    <div class="sidebar-logo">
      <el-icon :size="20" color="var(--primary)"><Coins /></el-icon>
      <span v-show="!collapsed" class="logo-text">数据治理平台</span>
    </div>

    <nav class="sidebar-nav">
      <div class="nav-group">
        <p v-show="!collapsed" class="nav-group-label">功能导航</p>
        <NuxtLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ active: isNavActive(item) }"
        >
          <el-icon :size="16"><component :is="item.icon" /></el-icon>
          <span v-show="!collapsed">{{ item.label }}</span>
        </NuxtLink>
      </div>
    </nav>

    <div class="sidebar-user" v-show="!collapsed">
      <el-avatar :size="26" class="user-avatar">
        {{ authStore.user?.name?.charAt(0) }}
      </el-avatar>
      <div class="user-meta">
        <div class="user-name">{{ authStore.user?.name }}</div>
        <div class="user-dept">{{ authStore.user?.dept }}</div>
      </div>
    </div>

    <div class="sidebar-bottom">
      <div class="nav-item logout" @click="handleLogout">
        <el-icon :size="16"><LogOut /></el-icon>
        <span v-show="!collapsed">退出登录</span>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { Coins, Home, LayoutGrid, LogOut, Database, Sparkles, Settings } from 'lucide-vue-next'

defineProps({
  collapsed: { type: Boolean, default: false }
})

const route = useRoute()
const authStore = useAuthStore()
const router = useRouter()

const navItems = [
  { path: '/dashboard', label: '概览', icon: Home, exact: true },
  { path: '/dashboard/datasources', label: '数据源', icon: Database },
  { path: '/dashboard/catalog', label: '数据目录', icon: LayoutGrid },
  { path: '/dashboard/ai', label: 'AI 分析', icon: Sparkles },
  { path: '/dashboard/settings/ai', label: 'AI 设置', icon: Settings }
]

function isNavActive(item) {
  if (item.exact) {
    return route.path === item.path
  }
  return route.path === item.path || route.path.startsWith(item.path + '/')
}

function handleLogout() {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    authStore.logout()
    router.push('/login')
  }).catch(() => {})
}
</script>

<style scoped>
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--sidebar-width);
  background: var(--sidebar-bg);
  display: flex;
  flex-direction: column;
  transition: width 0.25s ease;
  z-index: 100;
  overflow: hidden;
  border-right: 1px solid rgba(255, 255, 255, 0.04);
}

.sidebar.collapsed {
  width: var(--sidebar-collapsed-width);
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  height: var(--header-height);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}

.logo-text {
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.92);
  white-space: nowrap;
  letter-spacing: 0.3px;
}

.sidebar-nav {
  flex: 1;
  padding: 10px 8px;
  overflow-y: auto;
  overflow-x: hidden;
}

.nav-group { margin-bottom: 4px; }

.nav-group-label {
  padding: 0 10px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.28);
  letter-spacing: 0.5px;
  margin-bottom: 6px;
  margin-top: 4px;
}

.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 10px;
  height: 36px;
  margin-bottom: 2px;
  border-radius: var(--radius);
  color: var(--sidebar-text);
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  white-space: nowrap;
  font-size: 13px;
  text-decoration: none;
}

.nav-item:hover {
  background: var(--sidebar-hover);
  color: rgba(255, 255, 255, 0.88);
}

.nav-item.active {
  background: var(--sidebar-active-bg);
  color: var(--sidebar-text-active);
  font-weight: 500;
}

.nav-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 2px;
  background: var(--primary);
  border-radius: 0 2px 2px 0;
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.user-avatar {
  background: var(--primary);
  font-size: 11px;
  flex-shrink: 0;
}

.user-meta { flex: 1; overflow: hidden; }

.user-name {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-dept {
  font-size: 11px;
  color: var(--sidebar-text);
  margin-top: 1px;
}

.sidebar-bottom {
  padding: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}

.logout:hover {
  background: rgba(239, 68, 68, 0.12) !important;
  color: #fca5a5 !important;
}
</style>
