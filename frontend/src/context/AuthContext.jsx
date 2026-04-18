import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('newssure_user')
    return raw ? JSON.parse(raw) : null
  })

  const login = (userData) => {
    setUser(userData)
    localStorage.setItem('newssure_user', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('newssure_user')
  }

  const updateUser = (patch) => {
    const updated = { ...user, ...patch }
    setUser(updated)
    localStorage.setItem('newssure_user', JSON.stringify(updated))
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
