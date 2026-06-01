import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { authApi } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const initialized = useRef(false)  // guard chống StrictMode double-invoke

  useEffect(() => {
    // React 18 StrictMode chạy effect 2 lần trong dev — guard này ngăn exchange token 2 lần
    if (initialized.current) return
    initialized.current = true

    const init = async () => {
      try {
        // login_token có thể ở 2 nơi:
        // 1. Hash: http://host/geospeak/#/app?login_token=xxx  (HashRouter)
        // 2. Search: http://host/geospeak/?login_token=xxx#/app (nếu redirect khác)
        const hashStr = window.location.hash  // "#/app?login_token=xxx"
        const hashSearch = hashStr.includes('?') ? hashStr.split('?')[1] : ''
        const hashParams = new URLSearchParams(hashSearch)
        const searchParams = new URLSearchParams(window.location.search)

        const loginToken = hashParams.get('login_token') || searchParams.get('login_token')

        if (loginToken) {
          // Exchange one-time token → JWT
          const res = await authApi.exchange(loginToken)
          const { access_token } = res.data
          localStorage.setItem('gs_token', access_token)
          // Reload sạch URL (không còn login_token)
          window.location.replace('/geospeak/#/app')
          return
        }

        // Dùng JWT đã có
        const token = localStorage.getItem('gs_token')
        if (token) {
          const meRes = await authApi.getMe()
          setUser(meRes.data?.data || null)
        }
      } catch (e) {
        console.error('[AuthContext] init failed:', e)
        localStorage.removeItem('gs_token')
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    init()
  }, [])

  const logout = () => {
    localStorage.removeItem('gs_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() { return useContext(AuthContext) }
