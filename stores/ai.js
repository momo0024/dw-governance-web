import { defineStore } from 'pinia'
import { runAiQuery } from '~/api/ai'

let seq = 0
function nextId() {
  seq += 1
  return `msg_${Date.now()}_${seq}`
}

export const useAiChatStore = defineStore('aiChat', {
  state: () => ({
    messages: [],
    loading: false
  }),

  actions: {
    reset() {
      this.messages = []
    },

    async sendQuestion(question, accessLevel) {
      const trimmed = (question || '').trim()
      if (!trimmed || this.loading) return

      this.messages.push({ id: nextId(), role: 'user', content: trimmed })

      this.messages.push({
        id: nextId(),
        role: 'assistant',
        status: 'loading',
        content: '',
        error: '',
        result: null
      })
      const assistantIndex = this.messages.length - 1
      this.loading = true

      try {
        const result = await runAiQuery(trimmed, accessLevel)
        this.messages[assistantIndex].status = result.status
        this.messages[assistantIndex].content = result.answer
        this.messages[assistantIndex].result = result.status === 'ok' ? result : null
      } catch (err) {
        this.messages[assistantIndex].status = 'error'
        this.messages[assistantIndex].error = err?.message || '请求大模型失败，请稍后重试'
      } finally {
        this.loading = false
      }
    }
  }
})
