// Protección de rutas por rol
import { Navigate } from 'react-router-dom'
import { useAuthContext } from '../features/auth/AuthContext'

const PrivateRoute = ({ children, rolesPermitidos }) => {
  const { user, loading } = useAuthContext()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (rolesPermitidos && !rolesPermitidos.includes(user.rol)) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default PrivateRoute