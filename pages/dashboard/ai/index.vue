<script setup>
import { Sparkles, Send, Trash2, Settings } from 'lucide-vue-next'
import { useAiChatStore } from '~/stores/ai'
import { useAiSettingsStore } from '~/stores/aiSettings'

definePageMeta({ middleware: 'auth', title: 'AI 分析' })

const authStore = useAuthStore()
const aiSettingsStore = useAiSettingsStore()
const chatStore = useAiChatStore()

onMounted(() => {
  if (!aiSettingsStore.loaded) aiSettingsStore.load()
})

const question = ref('')
const scrollRef = ref(null)

const suggestions = [
  '订单事实表里最近的订单金额是多少？',
  '帮我查一下用户风险评分表的数据',
  '用图表展示销售日报的汇总数据',
  '财务结算表里的银行账号是多少？'
]

async function handleSend(text) {
  const q = (text ?? question.value).trim()
  if (!q) return
  if (!aiSettingsStore.isConfigured) {
    ElMessage.warning('请先前往「AI 设置」配置大模型服务后再使用')
    return
  }
  question.value = ''
  await chatStore.sendQuestion(q, authStore.user?.accessLevel ?? 1)
  await nextTick()
  scrollToBottom()
}

function scrollToBottom() {
  if (scrollRef.value) {
    scrollRef.value.scrollTop = scrollRef.value.scrollHeight
  }
}

function handleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}

function handleClear() {
  if (!chatStore.messages.length) return
  ElMessageBox.confirm('确定要清空当前对话吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    chatStore.reset()
  }).catch(() => {})
}
</script>

<template>
  <div class="page-container ai-page">
    <div class="page-header">
      <div>
        <div class="page-title">AI 分析</div>
        <div class="page-subtitle">通过自然语言提问，AI 将结合您的数据权限生成表格、SQL 或图表回答</div>
      </div>
      <div class="header-actions">
        <NuxtLink to="/dashboard/settings/ai">
          <el-button :icon="Settings">AI 设置</el-button>
        </NuxtLink>
        <el-button :icon="Trash2" @click="handleClear">清空对话</el-button>
      </div>
    </div>

    <el-alert
      v-if="!aiSettingsStore.isConfigured"
      type="warning"
      show-icon
      :closable="false"
      class="config-alert"
    >
      <template #default>
        尚未配置大模型服务，请前往
        <NuxtLink to="/dashboard/settings/ai" class="alert-link">AI 设置</NuxtLink>
        页面填写 API Key 后再开始使用。
      </template>
    </el-alert>

    <div class="card chat-card">
      <div ref="scrollRef" class="chat-scroll">
        <div v-if="!chatStore.messages.length" class="chat-empty">
          <el-icon :size="34" color="var(--primary)"><Sparkles /></el-icon>
          <div class="empty-title">向 AI 提问，探索您有权限访问的数据</div>
          <div class="empty-desc">回答将严格遵循您在权限审计系统中被分配的数据权限，绝密字段不会展示</div>
          <div class="suggestion-list">
            <el-tag
              v-for="s in suggestions"
              :key="s"
              class="suggestion-tag"
              effect="plain"
              @click="handleSend(s)"
            >
              {{ s }}
            </el-tag>
          </div>
        </div>

        <ChatMessage
          v-for="msg in chatStore.messages"
          :key="msg.id"
          :message="msg"
        />
      </div>

      <div class="chat-input-bar">
        <el-input
          v-model="question"
          type="textarea"
          :rows="2"
          resize="none"
          placeholder="输入您的问题，例如：帮我看看订单事实表最近的订单金额（Enter 发送，Shift+Enter 换行）"
          :disabled="chatStore.loading"
          @keydown="handleKeydown"
        />
        <el-button
          type="primary"
          :icon="Send"
          :loading="chatStore.loading"
          class="send-btn"
          @click="handleSend()"
        >
          发送
        </el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - var(--header-height) - 32px);
}

.header-actions {
  display: flex;
  gap: 10px;
}

.config-alert { margin-bottom: 12px; }

.alert-link {
  color: var(--primary);
  font-weight: 600;
}

.chat-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 0;
  overflow: hidden;
}

.chat-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px;
}

.chat-empty {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--text-secondary);
  gap: 6px;
  padding: 40px 20px;
}

.empty-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin-top: 10px;
}

.empty-desc {
  font-size: 12.5px;
  max-width: 420px;
  line-height: 1.7;
}

.suggestion-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 18px;
  max-width: 560px;
}

.suggestion-tag {
  cursor: pointer;
}

.suggestion-tag:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.chat-input-bar {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  padding: 14px 20px;
  border-top: 1px solid var(--border-light);
  background: #fafbfc;
}

.send-btn {
  flex-shrink: 0;
  height: 56px;
}
</style>
