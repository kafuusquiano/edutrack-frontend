// Componente Sidebar
import { NavLink } from 'react-router-dom'
import { useAuthContext } from '../../../features/auth/AuthContext'
import { ROLES } from '../../../utils/constants'

const MENU = {
  [ROLES.ESTUDIANTE]: [
    { to: '/estudiante/dashboard',       label: 'Dashboard',       icon: '🏠' },
    { to: '/estudiante/solicitudes',     label: 'Solicitudes',     icon: '📋' },
    { to: '/estudiante/horas',           label: 'Mis Horas',       icon: '⏱️' },
    { to: '/estudiante/documentos',      label: 'Documentos',      icon: '📁' },
    { to: '/estudiante/evaluaciones',    label: 'Evaluaciones',    icon: '⭐' },
    { to: '/estudiante/notificaciones',  label: 'Notificaciones',  icon: '🔔' },
  ],
  [ROLES.EMPRESA]: [
    { to: '/empresa/dashboard',          label: 'Dashboard',       icon: '🏠' },
    { to: '/empresa/practicantes',       label: 'Practicantes',    icon: '👥' },
    { to: '/empresa/evaluaciones',       label: 'Evaluaciones',    icon: '⭐' },
    { to: '/empresa/notificaciones',     label: 'Notificaciones',  icon: '🔔' },
  ],
  [ROLES.COORDINADOR]: [
    { to: '/coordinador/dashboard',      label: 'Dashboard',       icon: '🏠' },
    { to: '/coordinador/solicitudes',    label: 'Solicitudes',     icon: '📋' },
    { to: '/coordinador/convenios',      label: 'Convenios',       icon: '🤝' },
    { to: '/coordinador/reportes',       label: 'Reportes',        icon: '📊' },
    { to: '/coordinador/notificaciones', label: 'Notificaciones',  icon: '🔔' },
  ],
}

const Sidebar = () => {
  const { user } = useAuthContext()
  const items = MENU[user?.rol] || []

  return (
    <aside className="w-64 min-h-screen bg-blue-900 text-white flex flex-col">
      <div className="px-6 py-5 border-b border-blue-800">
        <h1 className="text-xl font-bold tracking-wide">EduTrack</h1>
        <p className="text-blue-300 text-xs mt-0.5">Prácticas Preprofesionales</p>
      </div>

      <div className="px-6 py-4 border-b border-blue-800">
        <p className="text-sm font-semibold truncate">{user?.nombre}</p>
        <span className="text-xs bg-blue-700 text-blue-200 px-2 py-0.5 rounded-full">
          {user?.rol}
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition
              ${isActive
                ? 'bg-blue-700 text-white font-semibold'
                : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`
            }
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
