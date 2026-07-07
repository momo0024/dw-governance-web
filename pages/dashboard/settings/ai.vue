<script setup>
import { KeyRound, ShieldCheck, CircleCheck, CircleAlert } from 'lucide-vue-next'
import { useAiSettingsStore, MODEL_PRESETS } from '~/stores/aiSettings'
import { testConnection } from '~/api/ai'

definePageMeta({ middleware: 'auth', title: 'AI 设置' })

const settingsStore = useAiSettingsStore()

const form = reactive({
  baseURL: '',
  apiKey: '',
  model: ''
})

onMounted(() => {
  if (!settingsStore.loaded) settingsStore.load()
  form.baseURL = settingsStore.baseURL
  form.apiKey = settingsStore.apiKey
  form.model = settingsStore.model
})

const saving = ref(false)
const testing = ref(false)
const testResult = ref(null) // { success: boolean, message: string }

function applyPreset(preset) {
  form.baseURL = preset.baseURL
  form.model = preset.model
  testResult.value = null
}

function handleSave() {
  if (!form.baseURL || !form.model) {
    ElMessage.warning('请填写 API Base URL 与模型名称')
    return
  }
  saving.value = true
  setTimeout(() => {
    settingsStore.save({ baseURL: form.baseURL.trim(), apiKey: form.apiKey.trim(), model: form.model.trim() })
    saving.value = false
    testResult.value = null
    ElMessage.success('AI 服务配置已保存至本地浏览器')
  }, 200)
}

function handleClearKey() {
  ElMessageBox.confirm('确定要清除已保存的 API Key 吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    form.apiKey = ''
    settingsStore.clearApiKey()
    ElMessage.success('已清除 API Key')
  }).catch(() => {})
}

async function handleTest() {
  if (!form.apiKey || !form.baseURL || !form.model) {
    ElMessage.warning('请先填写完整的 Base URL / API Key / 模型名称')
    return
  }
  testing.value = true
  testResult.value = null
  try {
    const reply = await testConnection({ baseURL: form.baseURL.trim(), apiKey: form.apiKey.trim(), model: form.model.trim() })
    testResult.value = { success: true, message: `连接成功，模型回复：${reply || '（空）'}` }
  } catch (err) {
    testResult.value = { success: false, message: err.message || '连接失败，请检查配置' }
  } finally {
    testing.value = false
  }
}
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <div class="page-title">AI 分析设置</div>
        <div class="page-subtitle">配置大模型服务，用于「AI 分析」自然语言问答功能，密钥仅保存在本地浏览器</div>
      </div>
    </div>

    <div class="ai-settings-layout">
      <div class="card settings-card">
        <div class="card-section-title">
          <el-icon :size="16" color="var(--primary)"><KeyRound /></el-icon>
          <span>大模型服务配置</span>
        </div>

        <el-form label-position="top" class="settings-form">
          <el-form-item label="API Base URL">
            <el-input v-model="form.baseURL" placeholder="例如 https://api.openai.com/v1" />
          </el-form-item>

          <el-form-item label="API Key">
            <el-input
              v-model="form.apiKey"
              type="password"
              show-password
              placeholder="请输入大模型服务的 API Key"
              autocomplete="new-password"
            />
            <div class="form-tip">
              <el-icon :size="13"><ShieldCheck /></el-icon>
              仅保存在当前浏览器 localStorage 中，不会上传至任何服务器；请求时直接从浏览器发往大模型服务商
            </div>
          </el-form-item>

          <el-form-item label="模型名称">
            <el-input v-model="form.model" placeholder="例如 gpt-4o-mini" />
          </el-form-item>

          <el-form-item label="常用服务预设">
            <div class="preset-list">
              <el-tag
                v-for="preset in MODEL_PRESETS"
                :key="preset.label"
                class="preset-tag"
                effect="plain"
                @click="applyPreset(preset)"
              >
                {{ preset.label }}
              </el-tag>
            </div>
          </el-form-item>

          <div v-if="testResult" class="test-result" :class="testResult.success ? 'success' : 'fail'">
            <el-icon :size="15">
              <CircleCheck v-if="testResult.success" />
              <CircleAlert v-else />
            </el-icon>
            <span>{{ testResult.message }}</span>
          </div>

          <div class="form-actions">
            <el-button @click="handleClearKey" :disabled="!form.apiKey">清除密钥</el-button>
            <el-button :loading="testing" @click="handleTest">测试连接</el-button>
            <el-button type="primary" :loading="saving" @click="handleSave">保存配置</el-button>
          </div>
        </el-form>
      </div>

      <div class="card tip-card">
        <div class="card-section-title">使用说明</div>
        <ul class="tip-list">
          <li>本平台通过 OpenAI 兼容协议（Chat Completions）直接从浏览器调用您配置的大模型服务，请确保该服务商允许浏览器端跨域调用；若被拒绝，请改用支持 CORS 的服务商或自行部署反向代理。</li>
          <li>「AI 分析」问答时，系统会先请求大模型理解您的问题涉及的库/表/字段，随后在<strong>本地</strong>做权限校验，未授权或不存在的数据不会发送给模型，也不会展示给您。</li>
          <li>由于当前为原型环境，暂无真实数据库连接，通过权限校验后的数据查询结果为模拟样例数据，仅用于演示大模型生成表格 / SQL / 图表的能力。</li>
          <li>API Key 具有较高权限，请勿在公共设备上保存；如更换设备需要重新配置。</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-settings-layout {
  display: grid;
  grid-template-columns: minmax(0, 640px) 1fr;
  gap: 16px;
  align-items: start;
}

.settings-card { padding: 20px 22px; }

.card-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.settings-form { max-width: 520px; }

.form-tip {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 6px;
  line-height: 1.6;
}

.preset-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.preset-tag {
  cursor: pointer;
}

.preset-tag:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.test-result {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 12.5px;
  line-height: 1.6;
  padding: 8px 10px;
  border-radius: var(--radius);
  margin-bottom: 14px;
}

.test-result.success {
  background: rgba(16, 185, 129, 0.08);
  color: #059669;
}

.test-result.fail {
  background: rgba(239, 68, 68, 0.08);
  color: #dc2626;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
}

.tip-card { padding: 20px 22px; }

.tip-list {
  padding-left: 18px;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tip-list li {
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.7;
}
</style>
