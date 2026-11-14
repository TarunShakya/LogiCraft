import { createContext, useContext, useState, useEffect } from "react"

const AuthContext = createContext()

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be inside AuthProvider")
  return ctx
}

// JWT expiry check - token expire hua ya nahi
const isTokenExpired = (token) => {
  if (!token) return true
  try {
    const payload = JSON.parse(atob(token.split(".")[1]))
    const exp = payload.exp * 1000 // ms me
    return Date.now() >= exp
  } catch {
    return true
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user")
      const token = localStorage.getItem("token")
      // Page load pe hi check karo - token expire hai toh user null
      if (!token || isTokenExpired(token)) {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        return null
      }
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  // Har 1 min me check karo - token expire hua toh auto logout
  useEffect(() => {
    const check = () => {
      const token = localStorage.getItem("token")
      if (token && isTokenExpired(token)) {
        console.log("Token expired - Auto logout!")
        logout()
        if (window.location.pathname !== "/login") {
          window.location.href = "/login"
        }
      }
    }
    check()
    const interval = setInterval(check, 60 * 1000) // 1 min me check
    return () => clearInterval(interval)
  }, [])

  const login = (data) => {
    const token = data.token || data.data?.token
    const userData = data.user || data.data?.user || data.data || data
    
    if (token) localStorage.setItem("token", token)
    if (userData) localStorage.setItem("user", JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isTokenExpired }}>
      {children}
    </AuthContext.Provider>
  )
}