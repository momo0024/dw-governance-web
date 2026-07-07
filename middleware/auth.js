export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore()

  if (to.path === '/') {
    return navigateTo(authStore.isLoggedIn ? '/dashboard' : '/login')
  }

  if (to.path === '/login') {
    if (authStore.isLoggedIn) {
      return navigateTo('/dashboard')
    }
    return
  }

  if (!authStore.isLoggedIn) {
    return navigateTo('/login')
  }
})
