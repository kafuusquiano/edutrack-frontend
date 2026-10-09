// Piezas del layout que conocen las features; MainLayout (shared) las recibe por ShellContext
import Sidebar    from './Sidebar/Sidebar'
import Navbar     from './Navbar/Navbar'
import { ChatWidget } from '../../features/asistente'
import { useAuthContext } from '../../shared/sesion/AuthContext'
import { ROLES } from '../../config/constants'
import { useModuloActivo } from '../modulos/ModulosContext'

/** EduBot solo está disponible para estudiantes (el backend lo restringe igual) y si el módulo está activo */
const Extras = () => {
  const { user } = useAuthContext()
  const moduloActivo = useModuloActivo()
  return user?.rol === ROLES.ESTUDIANTE && moduloActivo('asistente') ? <ChatWidget /> : null
}

export const SHELL = { Sidebar, Navbar, Extras }
