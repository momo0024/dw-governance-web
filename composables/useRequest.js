export function useRequest() {
  const { $axios } = useNuxtApp()

  async function get(url, params = {}) {
    return $axios.get(url, { params })
  }

  async function post(url, data = {}) {
    return $axios.post(url, data)
  }

  async function put(url, data = {}) {
    return $axios.put(url, data)
  }

  async function del(url) {
    return $axios.delete(url)
  }

  return { get, post, put, del }
}
