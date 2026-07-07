export function usePaginationLayout() {
  const layout = ref('total, sizes, prev, pager, next')

  function updateLayout() {
    const width = window.innerWidth
    if (width < 640) {
      layout.value = 'prev, pager, next'
    } else if (width < 900) {
      layout.value = 'total, prev, pager, next'
    } else if (width < 1200) {
      layout.value = 'total, sizes, prev, pager, next'
    } else {
      layout.value = 'total, sizes, prev, pager, next'
    }
  }

  onMounted(() => {
    updateLayout()
    window.addEventListener('resize', updateLayout)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', updateLayout)
  })

  return { layout }
}
