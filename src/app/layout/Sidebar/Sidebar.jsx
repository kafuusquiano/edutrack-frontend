// src/app/layout/Sidebar/Sidebar.jsx
import { NavLink } from 'react-router-dom'
import { X, UserCircle, Bot } from 'lucide-react'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { ROLES } from '../../../config/constants'
import {
  LayoutDashboard, FileText, Clock, FolderOpen,
  Star, Bell, Users, Handshake, BarChart2, UserCog, Building, Sparkles, Megaphone, MessagesSquare,
  ClipboardCheck, ListChecks, Briefcase, CalendarDays
} from 'lucide-react'
import { useTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { RUTAS_POR_ROL } from '../../../config/rutasPorRol'
import { useModuloActivo } from '../../modulos/ModulosContext'
import '../../../shared/styles/insignia.css'
import logoSrc from '../../../assets/images/logo-edutrack.png'
import './Sidebar.css'
import { ETIQUETA_ROL } from '../../../config/etiquetas'
import { getInitials } from '../../../shared/utils/presentacion'

// TODO: REDISEÑO — menú largo (hasta 13 entradas por rol): agrupar por secciones (Prácticas, Comunicación, Gestión)
const MENU = {
  [ROLES.ESTUDIANTE]: [
    { to: '/estudiante/dashboard',      label: 'Dashboard',      Icon: LayoutDashboard },
    { to: '/estudiante/solicitudes',    label: 'Solicitudes',    Icon: FileText        },
    { to: '/estudiante/horas',          label: 'Mis Horas',      Icon: Clock           },
    { to: '/estudiante/documentos',     label: 'Documentos',     Icon: FolderOpen      },
    { to: '/estudiante/evaluaciones',   label: 'Evaluaciones',   Icon: Star            },
    { to: '/estudiante/ofertas',        label: 'Ofertas',        Icon: Briefcase, modulo: 'ofertas' },
    { to: '/estudiante/calendario',     label: 'Calendario',     Icon: CalendarDays, modulo: 'calendario' },
    { to: '/estudiante/seguimiento',    label: 'Seguimiento',    Icon: ListChecks     },
    { to: '/estudiante/mensajes',       label: 'Mensajes',       Icon: MessagesSquare, contador: 'mensajes', modulo: 'mensajes' },
    { to: '/estudiante/avisos',         label: 'Avisos',         Icon: Megaphone,      contador: 'avisos', modulo: 'avisos' },
    { to: '/estudiante/notificaciones', label: 'Notificaciones', Icon: Bell            },
    { to: '/estudiante/asistente',      label: 'EduBot IA',      Icon: Bot, modulo: 'asistente' },
  ],
  [ROLES.EMPRESA]: [
    { to: '/empresa/dashboard',         label: 'Dashboard',      Icon: LayoutDashboard },
    { to: '/empresa/practicantes',      label: 'Practicantes',   Icon: Users           },
    { to: '/empresa/supervisores',      label: 'Supervisores',   Icon: UserCog         },
    { to: '/empresa/talento',           label: 'Talento',        Icon: Sparkles, modulo: 'talento' },
    { to: '/empresa/evaluaciones',      label: 'Evaluaciones',   Icon: Star            },
    { to: '/empresa/ofertas',        label: 'Ofertas',        Icon: Briefcase, modulo: 'ofertas' },
    { to: '/empresa/calendario',     label: 'Calendario',     Icon: CalendarDays, modulo: 'calendario' },
    { to: '/empresa/seguimiento',    label: 'Seguimiento',    Icon: ListChecks     },
    { to: '/empresa/revision',       label: 'Por revisar',    Icon: ClipboardCheck },
    { to: '/empresa/mensajes',       label: 'Mensajes',       Icon: MessagesSquare, contador: 'mensajes', modulo: 'mensajes' },
    { to: '/empresa/avisos',         label: 'Avisos',         Icon: Megaphone,      contador: 'avisos', modulo: 'avisos' },
    { to: '/empresa/notificaciones',    label: 'Notificaciones', Icon: Bell            },
    // EduBot IA no disponible para Empresa
  ],
  [ROLES.SUPERVISOR_EMPRESA]: [
    { to: '/supervisor/practicantes',   label: 'Mis practicantes', Icon: Users         },
    { to: '/supervisor/evaluaciones',   label: 'Evaluaciones',   Icon: Star            },
    { to: '/supervisor/calendario',     label: 'Calendario',     Icon: CalendarDays, modulo: 'calendario' },
    { to: '/supervisor/seguimiento',    label: 'Seguimiento',    Icon: ListChecks     },
    { to: '/supervisor/revision',       label: 'Por revisar',    Icon: ClipboardCheck },
    { to: '/supervisor/mensajes',       label: 'Mensajes',       Icon: MessagesSquare, contador: 'mensajes', modulo: 'mensajes' },
    { to: '/supervisor/avisos',         label: 'Avisos',         Icon: Megaphone,      contador: 'avisos', modulo: 'avisos' },
    { to: '/supervisor/notificaciones', label: 'Notificaciones', Icon: Bell            },
  ],
  [ROLES.COORDINADOR]: [
    { to: '/coordinador/dashboard',      label: 'Dashboard',      Icon: LayoutDashboard },
    { to: '/coordinador/solicitudes',    label: 'Solicitudes',    Icon: FileText        },
    { to: '/coordinador/convenios',      label: 'Convenios',      Icon: Handshake       },
    { to: '/coordinador/reportes',       label: 'Reportes',       Icon: BarChart2       },
    { to: '/coordinador/ofertas',        label: 'Ofertas',        Icon: Briefcase, modulo: 'ofertas' },
    { to: '/coordinador/calendario',     label: 'Calendario',     Icon: CalendarDays, modulo: 'calendario' },
    { to: '/coordinador/seguimiento',    label: 'Seguimiento',    Icon: ListChecks     },
    { to: '/coordinador/revision',       label: 'Por revisar',    Icon: ClipboardCheck },
    { to: '/coordinador/mensajes',       label: 'Mensajes',       Icon: MessagesSquare, contador: 'mensajes', modulo: 'mensajes' },
    { to: '/coordinador/avisos',         label: 'Avisos',         Icon: Megaphone,      contador: 'avisos', modulo: 'avisos' },
    { to: '/coordinador/notificaciones', label: 'Notificaciones', Icon: Bell            },
    // EduBot IA no disponible para Coordinador
  ],
  [ROLES.PLATAFORMA]: [
    { to: '/plataforma/instituciones',   label: 'Instituciones',  Icon: Building        },
    { to: '/plataforma/configuracion',   label: 'Configuración',  Icon: UserCog         },
  ],
  [ROLES.ADMIN_INSTITUCION]: [
    { to: '/coordinador/dashboard',      label: 'Dashboard',      Icon: LayoutDashboard },
    { to: '/coordinador/solicitudes',    label: 'Solicitudes',    Icon: FileText        },
    { to: '/coordinador/convenios',      label: 'Convenios',      Icon: Handshake       },
    { to: '/coordinador/reportes',       label: 'Reportes',       Icon: BarChart2       },
    { to: '/admin/usuarios',             label: 'Usuarios',       Icon: UserCog         },
    { to: '/admin/institucion',          label: 'Institución',    Icon: Building        },
    { to: '/coordinador/ofertas',        label: 'Ofertas',        Icon: Briefcase, modulo: 'ofertas' },
    { to: '/coordinador/calendario',     label: 'Calendario',     Icon: CalendarDays, modulo: 'calendario' },
    { to: '/coordinador/seguimiento',    label: 'Seguimiento',    Icon: ListChecks     },
    { to: '/coordinador/revision',       label: 'Por revisar',    Icon: ClipboardCheck },
    { to: '/coordinador/mensajes',       label: 'Mensajes',       Icon: MessagesSquare, contador: 'mensajes', modulo: 'mensajes' },
    { to: '/coordinador/avisos',         label: 'Avisos',         Icon: Megaphone,      contador: 'avisos', modulo: 'avisos' },
    { to: '/coordinador/notificaciones', label: 'Notificaciones', Icon: Bell            },
  ],
}

const ROL_LABEL = ETIQUETA_ROL

const PERFIL_ROUTE = Object.fromEntries(
  Object.entries(RUTAS_POR_ROL).map(([rol, rutas]) => [rol, rutas.perfil])
)

const Sidebar = ({ isOpen, onClose, collapsed, onToggleCollapse, onNavClick }) => {
  const { user } = useAuthContext()
  const { contadores } = useTiempoReal()
  const moduloActivo = useModuloActivo()
  // Los módulos opcionales apagados en el backend no aparecen en el menú
  const items    = (MENU[user?.rol] || []).filter(i => moduloActivo(i.modulo))

  const initials = getInitials(user?.nombre)

  const handleAsideClick = () => {
    if (collapsed) onToggleCollapse()
  }

  const handleNavClick = (e) => {
    e.stopPropagation()
    onNavClick()
  }

  return (
    <aside
      className={`sidebar${isOpen ? ' sidebar--open' : ''}${collapsed ? ' sidebar--collapsed' : ''}`}
      onClick={handleAsideClick}
    >
      <div className="sidebar__logo-brand">
        <img
          src={logoSrc}
          alt="EduTrack"
          className="sidebar__logo-img"
        />
        <div className="sidebar__logo-text">
          <div className="sidebar__logo-name">EduTrack</div>
          <div className="sidebar__logo-sub">Prácticas Preprofesionales</div>
        </div>
        <button className="sidebar__close" onClick={onClose} aria-label="Cerrar menú">
          <X size={18} />
        </button>
      </div>

      <NavLink
        to={PERFIL_ROUTE[user?.rol] || '#'}
        className="sidebar__profile"
        onClick={handleNavClick}
        title={collapsed ? user?.nombre : undefined}
      >
        <div className="sidebar__avatar">
          {user?.fotoPerfil
            ? <img src={user.fotoPerfil} alt="" className="sidebar__avatar-img"
                   referrerPolicy="no-referrer" />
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
        {items.map(({ to, label, Icon, contador }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar__link${isActive ? ' active' : ''}${label === 'EduBot IA' ? ' sidebar__link--bot' : ''}`
            }
            onClick={handleNavClick}
            title={collapsed ? label : undefined}
          >
            <Icon size={15} />
            <span>{label}</span>
            {contador && contadores[contador] > 0 && (
              <span className="com-insignia" aria-label={`${contadores[contador]} sin leer`}>
                {contadores[contador] > 99 ? '99+' : contadores[contador]}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">© 2026 | EduTrack</div>
    </aside>
  )
}

export default Sidebar