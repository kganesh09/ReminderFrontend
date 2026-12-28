
import {
  createContext,
  useContext,
  useState,
} from 'react'

import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [loading, setLoading] = useState(false)

  const login = async (email, password) => {
    setLoading(true)

    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      })

      const data = response.data

      if (!data.success || !data.token || !data.user) {
        throw new Error(data.message || 'Invalid login response')
      }

      const loggedInUser = {
        id: data.user.id,
        name: data.user.fullName,
        email: data.user.email,
        role: data.user.role,
      }

      if (!['SUPER_ADMIN', 'CLIENT', 'EMPLOYEE'].includes(loggedInUser.role)) {
        throw new Error('Invalid user role')
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(loggedInUser))

      setUser(loggedInUser)

      return loggedInUser

    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
