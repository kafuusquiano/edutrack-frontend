import { NavLink } from 'react-router-dom'
import { useAuthContext } from '../../../features/auth/AuthContext'
import { ROLES } from '../../../utils/constants'
import {
  LayoutDashboard, FileText, Clock, FolderOpen,
  Star, Bell, Users, Handshake, BarChart2, UserCircle
} from 'lucide-react'
import './Sidebar.css'

const MENU = {
  [ROLES.ESTUDIANTE]: [
    { to: '/estudiante/dashboard',      label: 'Dashboard',      Icon: LayoutDashboard },
    { to: '/estudiante/solicitudes',    label: 'Solicitudes',    Icon: FileText        },
    { to: '/estudiante/horas',          label: 'Mis Horas',      Icon: Clock           },
    { to: '/estudiante/documentos',     label: 'Documentos',     Icon: FolderOpen      },
    { to: '/estudiante/evaluaciones',   label: 'Evaluaciones',   Icon: Star            },
    { to: '/estudiante/notificaciones', label: 'Notificaciones', Icon: Bell            },
  ],
  [ROLES.EMPRESA]: [
    { to: '/empresa/dashboard',         label: 'Dashboard',      Icon: LayoutDashboard },
    { to: '/empresa/practicantes',      label: 'Practicantes',   Icon: Users           },
    { to: '/empresa/evaluaciones',      label: 'Evaluaciones',   Icon: Star            },
    { to: '/empresa/notificaciones',    label: 'Notificaciones', Icon: Bell            },
  ],
  [ROLES.COORDINADOR]: [
    { to: '/coordinador/dashboard',      label: 'Dashboard',      Icon: LayoutDashboard },
    { to: '/coordinador/solicitudes',    label: 'Solicitudes',    Icon: FileText        },
    { to: '/coordinador/convenios',      label: 'Convenios',      Icon: Handshake       },
    { to: '/coordinador/reportes',       label: 'Reportes',       Icon: BarChart2       },
    { to: '/coordinador/notificaciones', label: 'Notificaciones', Icon: Bell            },
  ],
}

const ROL_LABEL = {
  [ROLES.ESTUDIANTE]:  'Estudiante',
  [ROLES.EMPRESA]:     'Empresa',
  [ROLES.COORDINADOR]: 'Coordinador',
}

const PERFIL_ROUTE = {
  [ROLES.ESTUDIANTE]:  '/estudiante/perfil',
  [ROLES.EMPRESA]:     '/empresa/perfil',
  [ROLES.COORDINADOR]: '/coordinador/perfil',
}

const Sidebar = () => {
  const { user } = useAuthContext()
  const items    = MENU[user?.rol] || []

  const initials = user?.nombre
    ? user.nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <aside className="sidebar">

      <div className="sidebar__logo">
        <div className="sidebar__logo-name">EduTrack</div>
        <div className="sidebar__logo-sub">Prácticas Preprofesionales</div>
      </div>

      <NavLink to={PERFIL_ROUTE[user?.rol] || '#'} className="sidebar__profile">
        <div className="sidebar__avatar">
          {user?.fotoPerfil
            ? <img src={user.fotoPerfil} alt="" className="sidebar__avatar-img" />
            : initials
          }
        </div>
        <div className="sidebar__profile-info">
          <div className="sidebar__user-name">{user?.nombre}</div>
          <div className="sidebar__user-role">{ROL_LABEL[user?.rol]}</div>
        </div>
        <UserCircle size={14} className="sidebar__profile-icon" />
      </NavLink>

      <nav className="sidebar__nav">
        {items.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar__link${isActive ? ' active' : ''}`
            }
          >
            <Icon size={15} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">© 2026 | EduTrack</div>
    </aside>
  )
}

export default Sidebar