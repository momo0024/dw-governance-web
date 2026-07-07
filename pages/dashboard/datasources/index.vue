<script setup>
import { Database, ArrowRight } from 'lucide-vue-next'

definePageMeta({ middleware: 'auth', title: '数据源' })

const dataSourceStore = useDataSourceStore()
const catalogStore = useCatalogStore()
const router = useRouter()

onMounted(() => {
  dataSourceStore.fetchList()
  if (!catalogStore.databases.length) catalogStore.fetchDatabases()
})

function databaseCount(dsId) {
  return catalogStore.databases.filter((db) => db.dataSourceId === dsId).length
}

function goCatalog(dsId) {
  catalogStore.selectDataSource(dsId)
  router.push('/dashboard/catalog')
}

const typeColorMap = {
  Hive: '#f59e0b',
  MySQL: '#1677ff',
  PostgreSQL: '#8b5cf6',
  Doris: '#10b981'
}
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <div class="page-title">数据源</div>
        <div class="page-subtitle">当前账号可访问的数据源清单，权限由权限审计系统统一分配</div>
      </div>
    </div>

    <div v-loading="dataSourceStore.loading" class="ds-grid">
      <div v-for="ds in dataSourceStore.list" :key="ds.id" class="card ds-card" @click="goCatalog(ds.id)">
        <div class="ds-card-top">
          <div class="ds-icon" :style="{ background: (typeColorMap[ds.type] || '#1677ff') + '18', color: typeColorMap[ds.type] || '#1677ff' }">
            <el-icon :size="20"><Database /></el-icon>
          </div>
          <el-tag :type="ds.status === 'online' ? 'success' : 'info'" size="small">
            {{ ds.status === 'online' ? '在线' : '离线' }}
          </el-tag>
        </div>
        <div class="ds-name">{{ ds.name }}</div>
        <div class="ds-remark">{{ ds.remark }}</div>
        <div class="ds-meta">
          <span>{{ ds.type }}</span>
          <span class="ds-meta-sep">·</span>
          <span>{{ ds.host }}</span>
        </div>
        <div class="ds-footer">
          <span>{{ databaseCount(ds.id) }} 个库</span>
          <span class="ds-goto">进入数据目录 <el-icon :size="12"><ArrowRight /></el-icon></span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ds-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
}

.ds-card {
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
  margin-bottom: 0;
}

.ds-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.ds-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.ds-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: var(--radius-md);
}

.ds-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.ds-remark {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.6;
  min-height: 32px;
}

.ds-meta {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 8px;
  font-family: 'SFMono-Regular', Consolas, monospace;
}

.ds-meta-sep { margin: 0 6px; }

.ds-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--border-light);
  font-size: 12px;
  color: var(--text-secondary);
}

.ds-goto {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--primary);
  font-weight: 500;
}
</style>
