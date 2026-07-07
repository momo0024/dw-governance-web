<script setup>
import { Bot, User, CircleAlert, ShieldX, SearchX, LoaderCircle } from 'lucide-vue-next'
import { parseAiAnswer } from '~/utils/parseAiAnswer'
import SqlBlock from './SqlBlock.vue'
import ResultTable from './ResultTable.vue'
import ResultChart from './ResultChart.vue'

const props = defineProps({
  message: { type: Object, required: true }
})

const isUser = computed(() => props.message.role === 'user')

const parsed = computed(() => {
  if (isUser.value || !props.message.content) return { text: props.message.content || '', sql: null, chart: null }
  return parseAiAnswer(props.message.content)
})

const formattedText = computed(() => {
  const escaped = (parsed.value.text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>')
})

const statusMeta = computed(() => {
  switch (props.message.status) {
    case 'no_permission':
      return { icon: ShieldX, color: '#dc2626', label: '无权限' }
    case 'not_found':
      return { icon: SearchX, color: '#94a3b8', label: '未找到' }
    case 'error':
      return { icon: CircleAlert, color: '#dc2626', label: '出错了' }
    default:
      return null
  }
})
</script>

<template>
  <div class="chat-message" :class="{ 'is-user': isUser }">
    <div class="msg-avatar" :class="{ 'msg-avatar-user': isUser }">
      <el-icon :size="16"><component :is="isUser ? User : Bot" /></el-icon>
    </div>

    <div class="msg-body">
      <div v-if="message.status === 'loading'" class="msg-bubble msg-loading">
        <el-icon :size="14" class="spin"><LoaderCircle /></el-icon>
        AI 正在理解您的问题并校验权限...
      </div>

      <div v-else-if="message.status === 'error'" class="msg-bubble msg-error">
        <el-icon :size="14"><CircleAlert /></el-icon>
        {{ message.error }}
      </div>

      <div v-else class="msg-bubble" :class="{ 'msg-bubble-user': isUser }">
        <div v-if="statusMeta" class="status-badge" :style="{ color: statusMeta.color, background: statusMeta.color + '14' }">
          <el-icon :size="12"><component :is="statusMeta.icon" /></el-icon>
          {{ statusMeta.label }}
        </div>

        <div class="msg-text" v-html="formattedText"></div>

        <template v-if="message.result">
          <ResultTable
            :table-name="message.result.tableName"
            :columns="message.result.columns"
            :rows="message.result.rows"
          />
          <SqlBlock v-if="parsed.sql" :sql="parsed.sql" />
          <ResultChart v-if="parsed.chart" :chart="parsed.chart" />
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-message {
  display: flex;
  gap: 10px;
  padding: 4px 0;
}

.chat-message.is-user {
  flex-direction: row-reverse;
}

.msg-avatar {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--primary);
  color: #fff;
}

.msg-avatar-user {
  background: #64748b;
}

.msg-body {
  max-width: 74%;
  min-width: 0;
}

.chat-message.is-user .msg-body {
  display: flex;
  justify-content: flex-end;
}

.msg-bubble {
  display: inline-block;
  max-width: 100%;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  background: #fff;
  border: 1px solid var(--border-light);
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-primary);
}

.msg-bubble-user {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}

.msg-loading {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
}

.msg-error {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #dc2626;
  background: rgba(239, 68, 68, 0.06);
  border-color: rgba(239, 68, 68, 0.2);
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
  margin-bottom: 6px;
}

.msg-text :deep(strong) {
  font-weight: 600;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
