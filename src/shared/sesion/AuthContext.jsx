import { createContext, useContext, useState, useEffect } from 'react'
import { getMe } from './sesionApi'

const AuthContext = createContext(null)

// Sesión guardada en este navegador: se usa de inmediato para no esperar /auth/me antes de pintar la pantalla.
// /auth/me se pide igual en segundo plano: actualiza los datos o, si el token ya no vale, cierra la sesión.
const sesionGuardada = () => {
  try {
    const token = localStorage.getItem('token')
    const user = localStorage.getItem('user')
    return token && user ? JSON.parse(user) : null
  } catch {
    return null
  }
}

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(sesionGuardada)

  useEffect(() => {
    const token     = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (token && savedUser) {
      getMe()
        .then(res => {
          setUser(res.data.data)
          localStorage.setItem('user', JSON.stringify(res.data.data))
        })
        .catch((err) => {
          // Solo un token rechazado cierra la sesión; un corte de red momentáneo no saca al usuario
          if (![401, 403].includes(err.response?.status)) return
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setUser(null)
        })
    }
  }, [])

  const login = (token, userData) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }


  const updateUser = (parcial) => {
    setUser(prev => {
      const next = { ...prev, ...parcial }
      localStorage.setItem('user', JSON.stringify(next))
      return next
    })
  }

  // loading: siempre false (la sesión guardada se usa al instante); se mantiene para quien lo lee
  return (
    <AuthContext.Provider value={{ user, loading: false, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuthContext = () => useContext(AuthContext)