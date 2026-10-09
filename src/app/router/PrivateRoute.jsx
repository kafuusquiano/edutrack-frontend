// Protección de rutas por rol
import { Navigate } from 'react-router-dom'
import { useAuthContext } from '../../shared/sesion/AuthContext'
import Loader from '../../shared/components/Loader/Loader'

const PrivateRoute = ({ children, rolesPermitidos }) => {
  const { user, loading } = useAuthContext()

  // Mientras se comprueba la sesión. Antes usaba clases de Tailwind, que no se generan (ningún CSS importa
  // Tailwind): la pantalla quedaba en blanco. Ahora usa el mismo Loader que la carga de cada sección.
  if (loading) return <Loader fullScreen />

  if (!user) return <Navigate to="/login" replace />

  if (rolesPermitidos && !rolesPermitidos.includes(user.rol)) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default PrivateRoute