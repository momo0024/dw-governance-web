<script setup>
import { Search, RefreshCw, FileText, LayoutGrid } from 'lucide-vue-next'

definePageMeta({ middleware: 'auth', title: '数据目录' })

const catalogStore = useCatalogStore()
const dataSourceStore = useDataSourceStore()
const authStore = useAuthStore()
const router = useRouter()

const selectedDataSourceId = ref('')
const selectedDb = ref('')
const searchKeyword = ref('')

onMounted(() => {
  dataSourceStore.fetchList()
  catalogStore.fetchDatabases()
})

watch(selectedDataSourceId, (dsId) => {
  selectedDb.value = ''
  catalogStore.tables = []
  catalogStore.tableTotal = 0
  catalogStore.selectDataSource(dsId)
})

watch(selectedDb, (db) => {
  if (db) {
    catalogStore.fetchTables(db, authStore.user?.accessLevel)
  }
})

function handleSearch() {
  catalogStore.setSearch(searchKeyword.value)
}

function handleReset() {
  searchKeyword.value = ''
  selectedDataSourceId.value = ''
  selectedDb.value = ''
  catalogStore.setSearch('')
}

function handleTableClick(row) {
  if (!row.hasAccess) return
  router.push(`/dashboard/catalog/${row.id}`)
}

const dsOptions = computed(() => dataSourceStore.list)
const dbOptions = computed(() => catalogStore.databasesByDataSource)
const tableList = computed(() => catalogStore.filteredTables)

const accessLevelMap = {
  public: { label: '公开', type: 'success' },
  internal: { label: '内部', type: 'primary' },
  confidential: { label: '机密', type: 'warning' },
  secret: { label: '绝密', type: 'danger' }
}

const { maxHeight } = useTableMaxHeight(320)
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <div class="page-title">数据目录</div>
        <div class="page-subtitle">展示您有权限访问的表和文件，绝密资产不可见</div>
      </div>
    </div>

    <!-- DataSource + DB Selector + Search -->
    <div class="filter-bar">
      <el-select
        v-model="selectedDataSourceId"
        placeholder="① 请选择数据源"
        class="filter-select"
        :loading="dataSourceStore.loading"
      >
        <el-option
          v-for="ds in dsOptions"
          :key="ds.id"
          :label="ds.name"
          :value="ds.id"
        >
          <span style="float: left;">{{ ds.name }}</span>
          <span style="float: right; font-size: 12px; color: #999;">{{ ds.type }}</span>
        </el-option>
      </el-select>

      <el-select
        v-model="selectedDb"
        placeholder="② 请选择数据库 / 数据集"
        class="filter-select"
        :disabled="!selectedDataSourceId"
        :loading="catalogStore.dbLoading"
      >
        <el-option
          v-for="db in dbOptions"
          :key="db.value"
          :label="db.label"
          :value="db.value"
        >
          <span style="float: left;">{{ db.label }}</span>
          <span style="float: right; font-size: 12px; color: #999;">{{ db.type }}</span>
        </el-option>
      </el-select>

      <el-input
        v-model="searchKeyword"
        placeholder="搜索表名 / 文件名"
        clearable
        class="filter-input"
        @keyup.enter="handleSearch"
      />
      <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
      <el-button :icon="RefreshCw" @click="handleReset">重置</el-button>

      <div class="legend">
        <span v-for="(v, k) in accessLevelMap" :key="k" class="legend-item">
          <el-tag :type="v.type">{{ v.label }}</el-tag>
        </span>
      </div>
    </div>

    <!-- Table List -->
    <div class="card table-wrap">
      <el-empty
        v-if="!selectedDataSourceId"
        description="请先选择一个数据源"
        :image-size="80"
        style="padding: 60px 0;"
      />
      <el-empty
        v-else-if="!selectedDb"
        description="请再选择一个数据库或数据集"
        :image-size="80"
        style="padding: 60px 0;"
      />

      <template v-else>
        <el-table
          v-loading="catalogStore.tableLoading"
          :data="tableList"
          stripe
          :max-height="maxHeight"
          style="width: 100%;"
          row-key="id"
          @row-click="handleTableClick"
          :row-class-name="(r) => r.row.hasAccess ? 'clickable-row' : 'no-access-row'"
        >
          <el-table-column type="index" width="55" label="#" />
          <el-table-column prop="name" label="名称" min-width="220">
            <template #default="{ row }">
              <div class="table-name-cell">
                <el-icon :size="15" :color="row.assetType === 'file' ? '#f59e0b' : '#1677ff'">
                  <component :is="row.assetType === 'file' ? FileText : LayoutGrid" />
                </el-icon>
                <span>{{ row.name }}</span>
                <el-tag :class="`access-${row.accessLevel}`" style="border-radius: 3px;">
                  {{ accessLevelMap[row.accessLevel]?.label }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="assetType" label="类型" width="90">
            <template #default="{ row }">
              <el-tag :type="row.assetType === 'file' ? 'warning' : 'info'">
                {{ row.assetType === 'file' ? '文件' : '表' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
          <el-table-column prop="owner" label="数据责任人" width="110" />
          <el-table-column prop="updatedAt" label="最近更新" width="160" />
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.hasAccess"
                type="primary"
                link
                @click.stop="handleTableClick(row)"
              >
                查看详情
              </el-button>
              <el-tooltip v-else content="权限不足，无法访问" placement="top">
                <el-button type="info" link disabled>无权限</el-button>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>

        <div class="table-pagination">
          <AppPagination
            :page="catalogStore.page"
            :page-size="catalogStore.pageSize"
            :total="catalogStore.tableTotal"
            @update:page="catalogStore.page = $event"
            @update:page-size="catalogStore.pageSize = $event"
          />
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.filter-select { width: min(220px, 100%); }
.filter-input { width: min(200px, 100%); }

.legend {
  margin-left: auto;
  display: flex;
  gap: 8px;
  align-items: center;
}

.legend-item { display: flex; align-items: center; gap: 4px; }

.table-name-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

:deep(.clickable-row) { cursor: pointer; }
:deep(.clickable-row:hover td) { background-color: #f0f7ff !important; }
:deep(.no-access-row td) { color: #c0c8d8; }
:deep(.no-access-row .table-name-cell span) { text-decoration: line-through; color: #c0c8d8; }
</style>
