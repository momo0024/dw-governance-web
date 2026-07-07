<script setup>
import { LayoutDashboard, FileText, LayoutGrid, TrendingUp, ArrowRight, Database, Sparkles } from 'lucide-vue-next'

definePageMeta({ middleware: 'auth', title: '概览' })

const authStore = useAuthStore()

const stats = [
  { label: '可访问数据库', value: '8', icon: LayoutDashboard, color: '#1677ff' },
  { label: '有权限表/文件', value: '246', icon: LayoutGrid, color: '#10b981' },
  { label: '今日更新', value: '12', icon: TrendingUp, color: '#f59e0b' },
  { label: '文件资产', value: '38', icon: FileText, color: '#8b5cf6' }
]
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <div class="page-title">数据治理概览</div>
        <div class="page-subtitle">
          欢迎，{{ authStore.user?.name }}（{{ authStore.user?.dept }}）—— 数据访问权限已按策略加载
        </div>
      </div>
    </div>

    <div class="stats-grid">
      <div v-for="stat in stats" :key="stat.label" class="stat-card card">
        <div class="stat-icon" :style="{ background: stat.color + '15', color: stat.color }">
          <el-icon :size="22"><component :is="stat.icon" /></el-icon>
        </div>
        <div class="stat-body">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
    </div>

    <div class="access-tip card">
      <el-alert
        title="访问权限说明"
        type="info"
        :closable="false"
        show-icon
        style="background: transparent; border: none; padding: 0;"
      >
        <template #default>
          <p style="color: var(--text-secondary); line-height: 1.8; margin-top: 4px;">
            您的数据访问权限由管理员统一配置。<strong>绝密（SECRET）</strong>级别的表和文件对所有用户不可见；
            <strong>机密（CONFIDENTIAL）</strong>级别仅对授权用户（等级≥2）开放查看，等级≥2 支持下载；
            <strong>内部（INTERNAL）</strong>及以下权限按账号等级分配。
            如需申请更多权限，请联系数据治理部门提交申请单。
          </p>
        </template>
      </el-alert>
    </div>

    <div class="quick-nav">
      <NuxtLink to="/dashboard/datasources" class="quick-card card">
        <el-icon :size="32" color="#10b981"><Database /></el-icon>
        <div>
          <div class="qc-title">数据源</div>
          <div class="qc-desc">查看已接入的数据源清单</div>
        </div>
        <el-icon color="#c8d3e2"><ArrowRight /></el-icon>
      </NuxtLink>

      <NuxtLink to="/dashboard/catalog" class="quick-card card">
        <el-icon :size="32" color="#1677ff"><LayoutGrid /></el-icon>
        <div>
          <div class="qc-title">数据目录</div>
          <div class="qc-desc">浏览可访问的表与文件</div>
        </div>
        <el-icon color="#c8d3e2"><ArrowRight /></el-icon>
      </NuxtLink>

      <NuxtLink to="/dashboard/ai" class="quick-card card">
        <el-icon :size="32" color="#8b5cf6"><Sparkles /></el-icon>
        <div>
          <div class="qc-title">AI 分析</div>
          <div class="qc-desc">自然语言提问，权限内自动生成回答</div>
        </div>
        <el-icon color="#c8d3e2"><ArrowRight /></el-icon>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 12px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1;
}

.stat-label {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 3px;
}

.access-tip { margin-bottom: 16px; }

.quick-nav { display: flex; flex-wrap: wrap; gap: 16px; }

.quick-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
  color: var(--text-primary);
  min-width: 260px;
}

.quick-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.qc-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.qc-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 3px;
}
</style>
