<script setup>
import { ArrowLeft, Download, Eye, Lock, FileText, LayoutGrid } from 'lucide-vue-next'

function fieldRowClass({ row }) {
  return row.permission === 'forbidden' ? 'forbidden-row' : ''
}

definePageMeta({ middleware: 'auth', title: '资产详情' })

const route = useRoute()
const router = useRouter()
const catalogStore = useCatalogStore()
const authStore = useAuthStore()
const tabsStore = useTabsStore()

const id = computed(() => route.params.id)
const detail = computed(() => catalogStore.currentDetail)
const loading = ref(true)

onMounted(async () => {
  await catalogStore.fetchDetail(id.value, authStore.user?.accessLevel)
  loading.value = false
  if (detail.value?.name) {
    tabsStore.updateTitle(route.fullPath, detail.value.name)
  }
})

function goBack() {
  router.push('/dashboard/catalog')
}

async function handleDownload() {
  if (!detail.value?.canDownload) return
  ElMessage.success('文件下载已开始')
}

const accessLevelMap = {
  public: { label: '公开', type: 'success' },
  internal: { label: '内部', type: 'primary' },
  confidential: { label: '机密', type: 'warning' }
}

const { maxHeight } = useTableMaxHeight(360, 480)

const forbiddenFieldCount = computed(() => (detail.value?.columns || []).filter((c) => c.permission === 'forbidden').length)
</script>

<template>
  <div class="page-container" v-loading="loading">
    <div class="page-header">
      <div class="back-btn" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
        <span>返回数据目录</span>
      </div>
    </div>

    <template v-if="detail">
      <!-- Asset Header -->
      <div class="card asset-header">
        <div class="asset-meta">
          <div class="asset-icon" :class="detail.assetType">
            <el-icon :size="24">
              <component :is="detail.assetType === 'file' ? FileText : LayoutGrid" />
            </el-icon>
          </div>
          <div class="asset-info">
            <div class="asset-name">{{ detail.name }}</div>
            <div class="asset-path">{{ detail.database }} / {{ detail.name }}</div>
          </div>
          <div class="asset-tags">
            <el-tag :type="accessLevelMap[detail.accessLevel]?.type">
              {{ accessLevelMap[detail.accessLevel]?.label }}
            </el-tag>
            <el-tag :type="detail.assetType === 'file' ? 'warning' : 'info'" style="margin-left: 8px;">
              {{ detail.assetType === 'file' ? '文件' : '数据表' }}
            </el-tag>
          </div>
        </div>

        <div class="asset-actions">
          <template v-if="detail.assetType === 'file'">
            <el-button
              v-if="detail.canView"
              type="primary"
              :icon="Eye"
              @click="$refs.fileViewerRef?.open()"
            >
              预览文件
            </el-button>
            <el-button
              v-if="detail.canDownload"
              :icon="Download"
              @click="handleDownload"
            >
              下载文件
            </el-button>
            <el-tooltip v-if="!detail.canView && !detail.canDownload" content="您没有查看或下载此文件的权限">
              <el-button :icon="Lock" disabled>权限不足</el-button>
            </el-tooltip>
          </template>
        </div>
      </div>

      <!-- Asset Description -->
      <div class="card">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="数据库">{{ detail.database }}</el-descriptions-item>
          <el-descriptions-item label="数据责任人">{{ detail.owner }}</el-descriptions-item>
          <el-descriptions-item label="最近更新">{{ detail.updatedAt }}</el-descriptions-item>
          <el-descriptions-item label="更新周期">{{ detail.updateCycle }}</el-descriptions-item>
          <el-descriptions-item label="数据量">{{ detail.rowCount ?? detail.fileSize }}</el-descriptions-item>
          <el-descriptions-item label="描述" :span="3">{{ detail.description }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- Table Fields (for table type) -->
      <template v-if="detail.assetType === 'table'">
        <div class="card">
          <div class="section-title-row">
            <div class="section-title">字段信息</div>
            <div v-if="forbiddenFieldCount" class="field-perm-tip">
              <el-icon :size="13"><Lock /></el-icon>
              <span>{{ forbiddenFieldCount }} 个字段因权限限制不可查看</span>
            </div>
          </div>
          <el-table :data="detail.columns" stripe :max-height="maxHeight" style="width: 100%; margin-top: 14px;" :row-class-name="fieldRowClass">
            <el-table-column prop="name" label="列名" width="180">
              <template #default="{ row }">
                <div class="field-name-cell">
                  <el-icon v-if="row.permission === 'forbidden'" :size="13" color="#dc2626"><Lock /></el-icon>
                  <span>{{ row.name }}</span>
                  <el-tag v-if="row.permission === 'masked'" type="warning" size="small">脱敏</el-tag>
                  <el-tag v-else-if="row.permission === 'forbidden'" type="danger" size="small">绝密</el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="字段类型" width="130" />
            <el-table-column prop="comment" label="字段含义" min-width="200" show-overflow-tooltip />
            <el-table-column prop="example" label="示例值" min-width="160" show-overflow-tooltip>
              <template #default="{ row }">
                <span :class="{ 'masked-value': row.permission !== 'visible' }">{{ row.example }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="updatedAt" label="最近更新" width="150" />
            <el-table-column prop="updateCycle" label="更新周期" width="110" />
            <el-table-column label="可空" width="70" align="center">
              <template #default="{ row }">
                <el-tag :type="row.nullable ? 'info' : 'danger'">
                  {{ row.nullable ? 'YES' : 'NO' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </template>

      <!-- File Content (for file type) -->
      <template v-if="detail.assetType === 'file'">
        <FileViewer ref="fileViewerRef" :file="detail" />
      </template>
    </template>

    <el-empty v-else-if="!loading" description="资产不存在或您没有访问权限" />
  </div>
</template>

<style scoped>
.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 14px;
  transition: color 0.2s;
}

.back-btn:hover { color: var(--primary); }

.asset-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
}

.asset-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.asset-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 12px;
  flex-shrink: 0;
}

.asset-icon.table { background: #eff6ff; color: #1677ff; }
.asset-icon.file { background: #fffbeb; color: #d97706; }

.asset-name {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.asset-path {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.asset-tags {
  display: flex;
  align-items: center;
  margin-left: 16px;
}

.asset-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.section-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.field-perm-tip {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #dc2626;
  background: #fef2f2;
  padding: 3px 10px;
  border-radius: 20px;
}

.field-name-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.masked-value {
  font-family: 'SFMono-Regular', Consolas, monospace;
  color: #94a3b8;
}

:deep(.forbidden-row) {
  background: #fef7f7 !important;
}

:deep(.forbidden-row td) {
  color: #b8bfcc !important;
}
</style>
