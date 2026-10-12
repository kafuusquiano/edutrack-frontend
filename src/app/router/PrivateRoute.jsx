// Protección de rutas por rol
import { Navigate, useLocation } from 'react-router-dom'
import { recordarDestino } from '../../config/rutasPorRol'
import { useAuthContext } from '../../shared/sesion/AuthContext'
import Loader from '../../shared/components/Loader/Loader'

const PrivateRoute = ({ children, rolesPermitidos }) => {
  const { user, loading } = useAuthContext()
  const location = useLocation()

  // Mientras se comprueba la sesión. Antes usaba clases de Tailwind, que no se generan (ningún CSS importa
  // Tailwind): la pantalla quedaba en blanco. Ahora usa el mismo Loader que la carga de cada sección.
  if (loading) return <Loader fullScreen />

  if (!user) {
    recordarDestino(location.pathname + location.search)
    return <Navigate to="/login" replace />
  }

  if (rolesPermitidos && !rolesPermitidos.includes(user.rol)) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default PrivateRoute