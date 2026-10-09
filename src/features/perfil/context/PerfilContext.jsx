// Estado compartido del perfil: lo leen la tarjeta y todas las secciones de la página
import { createContext, useContext, useEffect, useState } from 'react'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { getPerfil } from '../api/usuarioApi'

const PerfilContext = createContext(null)

export const PerfilProvider = ({ children }) => {
  const { user: usuarioSesion, updateUser } = useAuthContext()
  // Arranca con los datos de la sesión y se completa con el perfil del servidor
  const [usuario, setUsuario] = useState(usuarioSesion)

  useEffect(() => {
    getPerfil().then(res => setUsuario(res.data.data)).catch(() => {})
  }, [])

  /** Actualiza el perfil en pantalla y en la sesión (Navbar, Sidebar...). */
  const actualizarUsuario = (parcial) => {
    setUsuario(prev => ({ ...prev, ...parcial }))
    updateUser(parcial)
  }

  return (
    <PerfilContext.Provider value={{ usuario, actualizarUsuario }}>
      {children}
    </PerfilContext.Provider>
  )
}

export const usePerfil = () => useContext(PerfilContext)
