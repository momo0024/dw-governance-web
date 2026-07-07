<script setup>
import { Copy, Check } from 'lucide-vue-next'

const props = defineProps({
  sql: { type: String, required: true }
})

const copied = ref(false)

async function handleCopy() {
  try {
    await navigator.clipboard.writeText(props.sql)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1500)
  } catch {
    ElMessage.warning('复制失败，请手动选中复制')
  }
}
</script>

<template>
  <div class="sql-block">
    <div class="sql-block-header">
      <span class="sql-block-label">SQL</span>
      <el-button size="small" text @click="handleCopy">
        <el-icon :size="13" style="margin-right: 4px;">
          <Check v-if="copied" />
          <Copy v-else />
        </el-icon>
        {{ copied ? '已复制' : '复制' }}
      </el-button>
    </div>
    <pre class="sql-block-code"><code>{{ sql }}</code></pre>
  </div>
</template>

<style scoped>
.sql-block {
  border-radius: var(--radius-md);
  overflow: hidden;
  background: #0f172a;
  margin: 8px 0;
}

.sql-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  background: #1e293b;
}

.sql-block-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: #94a3b8;
}

.sql-block-header :deep(.el-button) {
  color: #cbd5e1;
}

.sql-block-header :deep(.el-button:hover) {
  color: #fff;
}

.sql-block-code {
  margin: 0;
  padding: 12px 14px;
  overflow-x: auto;
  font-family: 'SFMono-Regular', Consolas, Menlo, monospace;
  font-size: 12.5px;
  line-height: 1.7;
  color: #e2e8f0;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
