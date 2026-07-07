import { defineStore } from 'pinia'

const STORAGE_KEY = 'gov_ai_settings_v1'

export const MODEL_PRESETS = [
  { label: 'GPT-4o mini（OpenAI）', baseURL: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { label: 'GPT-4o（OpenAI）', baseURL: 'https://api.openai.com/v1', model: 'gpt-4o' },
  { label: 'DeepSeek Chat', baseURL: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  { label: '通义千问 qwen-plus（阿里云百炼）', baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
  { label: '智谱 GLM-4', baseURL: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4' },
  { label: '月之暗面 Kimi', baseURL: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' }
]

function defaultSettings() {
  return {
    baseURL: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini'
  }
}

function readStorage() {
  if (typeof window === 'undefined') return defaultSettings()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? { ...defaultSettings(), ...JSON.parse(raw) } : defaultSettings()
  } catch {
    return defaultSettings()
  }
}

function writeStorage(settings) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}

export const useAiSettingsStore = defineStore('aiSettings', {
  state: () => ({
    baseURL: '',
    apiKey: '',
    model: '',
    loaded: false
  }),

  getters: {
    isConfigured: (state) => !!(state.apiKey && state.baseURL && state.model),
    maskedApiKey: (state) => {
      if (!state.apiKey) return ''
      if (state.apiKey.length <= 8) return '****'
      return `${state.apiKey.slice(0, 4)}${'*'.repeat(Math.min(20, state.apiKey.length - 8))}${state.apiKey.slice(-4)}`
    }
  },

  actions: {
    load() {
      const s = readStorage()
      this.baseURL = s.baseURL
      this.apiKey = s.apiKey
      this.model = s.model
      this.loaded = true
    },

    save(patch) {
      Object.assign(this, patch)
      writeStorage({ baseURL: this.baseURL, apiKey: this.apiKey, model: this.model })
    },

    clearApiKey() {
      this.apiKey = ''
      writeStorage({ baseURL: this.baseURL, apiKey: '', model: this.model })
    }
  }
})
