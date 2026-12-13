import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" }
})

// Request - Token lagao
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response - 401 aaye toh Auto Logout + Redirect
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      console.log("Token expired - Auto logout!")
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      // Login page pe bhejo - agar already login page pe nahi hai toh
      if (window.location.pathname !== '/login') {
        window.location.href = "/login"
      }
    }
    return Promise.reject(err)
  }
)

export default api