export function useTableMaxHeight(offset = 300, cap = 520) {
  const maxHeight = ref(cap)

  function update() {
    maxHeight.value = Math.min(cap, Math.max(320, window.innerHeight - offset))
  }

  onMounted(() => {
    update()
    window.addEventListener('resize', update)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', update)
  })

  return { maxHeight }
}
