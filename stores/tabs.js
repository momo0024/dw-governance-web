import { defineStore } from 'pinia'

const HOME_PATH = '/dashboard'

export const useTabsStore = defineStore('tabs', {
  state: () => ({
    tabs: [{ path: HOME_PATH, title: '概览' }]
  }),
  actions: {
    openTab(tab) {
      if (!this.tabs.some(t => t.path === tab.path)) {
        this.tabs.push(tab)
      }
    },
    updateTitle(path, title) {
      const tab = this.tabs.find(t => t.path === path)
      if (tab) tab.title = title
    },
    closeTab(path, router) {
      const idx = this.tabs.findIndex(t => t.path === path)
      if (idx === -1 || path === HOME_PATH) return
      this.tabs.splice(idx, 1)
      if (router.currentRoute.value.fullPath === path) {
        const next = this.tabs[idx] || this.tabs[idx - 1]
        router.push(next.path)
      }
    },
    closeOthers(path) {
      this.tabs = this.tabs.filter(t => t.path === path || t.path === HOME_PATH)
    },
    closeAll(router) {
      this.tabs = this.tabs.filter(t => t.path === HOME_PATH)
      router.push(HOME_PATH)
    }
  }
})
