import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

// Attach user_id to every request if available
api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('newssure_user')
  if (raw) {
    const user = JSON.parse(raw)
    if (user?.user_id) {
      if (config.params) {
        config.params.user_id = user.user_id
      }
    }
  }
  return config
})

export default api
