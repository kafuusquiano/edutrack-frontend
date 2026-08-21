// Componente Navbar
import { useAuthContext } from '../../../features/auth/AuthContext'
import { useAuth } from '../../../features/auth/hooks/useAuth'

const Navbar = ({ title = 'EduTrack' }) => {
  const { user }   = useAuthContext()
  const { logout } = useAuth()

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10">
      <h2 className="text-slate-700 font-semibold text-lg">{title}</h2>

      <div className="flex items-center gap-4">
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