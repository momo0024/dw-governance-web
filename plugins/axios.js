import axios from 'axios'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()

  const instance = axios.create({
    baseURL: config.public.apiBase,
    timeout: 15000
  })

  instance.interceptors.request.use((cfg) => {
    const token = useCookie('token').value
    if (token) {
      cfg.headers.Authorization = `Bearer ${token}`
    }
    return cfg
  })

  instance.interceptors.response.use(
    (response) => response.data,
    (error) => {
      if (error.response?.status === 401) {
        useCookie('token').value = null
        navigateTo('/login')
      }
      return Promise.reject(error)
    }
  )

  nuxtApp.provide('axios', instance)
})
