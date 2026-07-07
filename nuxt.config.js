// https://nuxt.com/docs/api/configuration/nuxt-config
const apiProxyTarget = process.env.API_PROXY_TARGET || 'http://localhost:8080'

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  devServer: {
    port: 7081,
    host: 'localhost'
  },
  vite: {
    server: {
      strictPort: true
    },
    devtools: {
      config: {
        // 本地开发关闭浏览器授权弹窗；生产环境不会启用 DevTools
        clientAuth: false
      }
    }
  },
  modules: [
    '@pinia/nuxt',
    '@element-plus/nuxt'
  ],
  components: [
    { path: '~/components', pathPrefix: false }
  ],
  css: ['~/assets/styles/main.css'],
  elementPlus: {
    importStyle: 'css',
    defaultLocale: 'zh-cn'
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.API_BASE || '/api'
    },
    apiProxyTarget
  },
  nitro: {
    devProxy: {
      '/api': {
        target: apiProxyTarget,
        changeOrigin: true
      }
    },
    routeRules: {
      '/api/**': { proxy: `${apiProxyTarget}/api/**` }
    }
  }
})
