import { defineStore } from 'pinia'

const MOCK_USERS = {
  EMP001: {
    employeeId: 'EMP001', name: '张三', dept: '数据部',
    role: 'admin', accessLevel: 3,
    lastLogin: '2024-12-20 09:12:34', hasPermission: true
  },
  EMP002: {
    employeeId: 'EMP002', name: '李四', dept: '业务部',
    role: 'analyst', accessLevel: 2,
    lastLogin: '2024-12-19 14:22:10', hasPermission: true
  },
  EMP003: {
    employeeId: 'EMP003', name: '王五', dept: '运营部',
    role: 'viewer', accessLevel: 1,
    lastLogin: '2024-12-18 11:05:50', hasPermission: true
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null
  }),

  getters: {
    isLoggedIn: (state) => !!state.user && !!state.token
  },

  actions: {
    async login(employeeId, password) {
      await new Promise(r => setTimeout(r, 600))

      const user = MOCK_USERS[employeeId]

      if (!user) {
        throw new Error('工号不存在，请确认后重试')
      }
      if (password !== '123456') {
        throw new Error('密码错误，请重新输入')
      }
      if (!user.hasPermission) {
        throw new Error('该工号无权限访问本系统，请联系数据治理部门申请')
      }

      this.user = user
      this.token = `mock_token_${employeeId}_${Date.now()}`

      const tokenCookie = useCookie('token', { maxAge: 60 * 60 * 8 })
      const userCookie = useCookie('user', { maxAge: 60 * 60 * 8 })
      tokenCookie.value = this.token
      userCookie.value = JSON.stringify(user)
    },

    logout() {
      this.user = null
      this.token = null
      useCookie('token').value = null
      useCookie('user').value = null
    },

    restoreFromCookie() {
      const token = useCookie('token').value
      const userStr = useCookie('user').value
      if (token && userStr) {
        try {
          this.token = token
          this.user = typeof userStr === 'string' ? JSON.parse(userStr) : userStr
        } catch {
          this.logout()
        }
      }
    }
  }
})
