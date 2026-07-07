<template>
  <div class="file-viewer">
    <el-dialog
      v-model="visible"
      :title="file?.name"
      width="760px"
      destroy-on-close
    >
      <div v-if="file?.canView" class="file-content">
        <div class="file-meta-bar">
          <span class="meta-item">
            <el-icon><FileText /></el-icon>
            {{ file?.fileType?.toUpperCase() }} 文件
          </span>
          <span class="meta-item">
            <el-icon><Clock /></el-icon>
            更新于 {{ file?.updatedAt }}
          </span>
          <span class="meta-item">
            <el-icon><Files /></el-icon>
            {{ file?.fileSize }}
          </span>
        </div>

        <!-- Preview area -->
        <div class="preview-area">
          <template v-if="['txt', 'log', 'csv'].includes(file?.fileType)">
            <pre class="text-preview">{{ previewContent }}</pre>
          </template>
          <template v-else-if="['pdf'].includes(file?.fileType)">
            <div class="pdf-placeholder">
              <el-icon :size="48" color="#c8d3e2"><FileText /></el-icon>
              <p>PDF 预览需要浏览器插件支持</p>
            </div>
          </template>
          <template v-else>
            <div class="generic-preview">
              <el-icon :size="48" color="#1677ff"><FileText /></el-icon>
              <p>{{ file?.name }}</p>
              <p class="preview-size">{{ file?.fileSize }}</p>
            </div>
          </template>
        </div>
      </div>

      <el-result
        v-else
        icon="warning"
        title="无预览权限"
        sub-title="您没有查看此文件内容的权限，请联系数据治理部门申请"
      />

      <template #footer>
        <el-button @click="visible = false">关闭</el-button>
        <el-button
          v-if="file?.canDownload"
          type="primary"
          :icon="Download"
          @click="handleDownload"
        >
          下载文件
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { FileText, Clock, Files, Download } from 'lucide-vue-next'

const props = defineProps({
  file: { type: Object, default: null }
})

const visible = ref(false)

const previewContent = `# 数据文件预览\n\n文件名称：${props.file?.name}\n更新时间：${props.file?.updatedAt}\n\n--- 内容预览 ---\n\nID,Name,Value,Date\n1,示例数据A,10234,2024-01-01\n2,示例数据B,20567,2024-01-02\n3,示例数据C,15899,2024-01-03\n...\n\n（仅展示前100行）`

function open() {
  visible.value = true
}

function handleDownload() {
  ElMessage.success('文件下载已开始，请在下载记录中查看')
}

defineExpose({ open })
</script>

<style scoped>
.file-meta-bar {
  display: flex;
  gap: 20px;
  align-items: center;
  padding: 10px 14px;
  background: #f7f9fc;
  border-radius: 6px;
  margin-bottom: 16px;
  border: 1px solid var(--border);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-secondary);
}

.text-preview {
  background: #1e2d45;
  color: #c9d8f0;
  padding: 16px;
  border-radius: 6px;
  font-size: 13px;
  font-family: 'Consolas', 'Monaco', monospace;
  line-height: 1.6;
  overflow: auto;
  max-height: 360px;
  white-space: pre-wrap;
  word-break: break-all;
}

.pdf-placeholder,
.generic-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px;
  background: #f7f9fc;
  border-radius: 6px;
  gap: 10px;
  color: var(--text-secondary);
  font-size: 14px;
}

.preview-size {
  font-size: 12px;
  color: var(--text-placeholder);
}
</style>
