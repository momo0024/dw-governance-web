<script setup>
import { Lock } from 'lucide-vue-next'

const props = defineProps({
  tableName: { type: String, default: '' },
  columns: { type: Array, required: true },
  rows: { type: Array, required: true }
})
</script>

<template>
  <div class="result-table">
    <div class="result-table-header">
      <span class="result-table-title">查询结果{{ tableName ? `：${tableName}` : '' }}</span>
      <span class="result-table-count">共 {{ rows.length }} 行（示例数据）</span>
    </div>
    <el-table :data="rows" size="small" border stripe class="result-el-table">
      <el-table-column
        v-for="col in columns"
        :key="col.name"
        :prop="col.name"
        :label="col.comment || col.name"
        min-width="130"
        show-overflow-tooltip
      >
        <template #header>
          <span class="col-header">
            <el-icon v-if="col.permission === 'masked'" :size="11" color="#f59e0b"><Lock /></el-icon>
            {{ col.comment || col.name }}
          </span>
        </template>
      </el-table-column>
    </el-table>
    <div v-if="columns.some(c => c.permission === 'masked')" class="result-table-tip">
      <el-icon :size="12" color="#f59e0b"><Lock /></el-icon>
      标记字段已根据您的权限做脱敏展示
    </div>
  </div>
</template>

<style scoped>
.result-table {
  margin: 10px 0;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: #fff;
}

.result-table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: #f8fafc;
  border-bottom: 1px solid var(--border-light);
}

.result-table-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.result-table-count {
  font-size: 11.5px;
  color: var(--text-secondary);
}

.result-el-table {
  font-size: 12.5px;
}

.col-header {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.result-table-tip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  font-size: 11.5px;
  color: #b45309;
  background: rgba(245, 158, 11, 0.06);
}
</style>
