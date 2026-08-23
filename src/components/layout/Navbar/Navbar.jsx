// Componente Navbar
import { useAuthContext } from '../../../features/auth/AuthContext'
import { useAuth } from '../../../features/auth/hooks/useAuth'
import { contarNoLeidas } from '../../../api/notificacionApi'
import useFetch from '../../../hooks/useFetch'
import { Link } from 'react-router-dom'

const Navbar = ({ title = 'EduTrack' }) => {
  const { user }   = useAuthContext()
  const { logout } = useAuth()

  const { data: noLeidas } = useFetch(contarNoLeidas)
  const count = noLeidas || 0

  const notifRoute = user?.rol === 'ESTUDIANTE'  ? '/estudiante/notificaciones'
                   : user?.rol === 'EMPRESA'      ? '/empresa/notificaciones'
                   : '/coordinador/notificaciones'

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10">
      <h2 className="text-slate-700 font-semibold text-lg">{title}</h2>

      <div className="flex items-center gap-5">
        {/* Notificaciones */}
        <Link to={notifRoute} className="relative">
          <span className="text-xl">🔔</span>
          {count > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs
              rounded-full w-4 h-4 flex items-center justify-center font-bold">
              {count > 9 ? '9+' : count}
            </span>
          )}
        </Link>

        <span className="text-sm text-slate-500">
          Hola, <span className="font-medium text-slate-700">{user?.nombre}</span>
        </span>

        <button
          onClick={logout}
          className="text-sm text-red-500 hover:text-red-700 font-medium transition"
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  )
}

export default Navbar