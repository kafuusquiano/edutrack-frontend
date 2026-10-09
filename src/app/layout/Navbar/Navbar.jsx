// src/app/layout/Navbar/Navbar.jsx
import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, User, Settings, Menu } from 'lucide-react'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { RUTAS_POR_ROL, rutaDeEnlace } from '../../../config/rutasPorRol'
import { useEventosTiempoReal, useTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { useAuth } from '../../../features/auth'
import { getMisNotificaciones, marcarLeida } from '../../../features/notificaciones'
import useFetch from '../../../shared/hooks/useFetch'
import './Navbar.css'
import { getInitials } from '../../../shared/utils/presentacion'


/* ── Íconos SVG ── */
const IconBell = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
)
const IconInfo = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)
const IconAlerta = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)
const IconExito = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
)

const TIPO_ICON = {
  INFO:   { Icon: IconInfo,   cls: 'info'   },
  ALERTA: { Icon: IconAlerta, cls: 'alerta' },
  EXITO:  { Icon: IconExito,  cls: 'exito'  },
}

/* ── Dropdown de notificaciones ── */
const NotifDropdown = ({ notifRoute, onClose, refetchCount, rol }) => {
  const navigate = useNavigate()
  const { data, refetch } = useFetch(getMisNotificaciones)
  const preview = (data || []).filter(n => !n.leida).slice(0, 4)
  useEventosTiempoReal(['NOTIFICACION'], refetch)

  const handleLeer = async (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await marcarLeida(id)
    } catch { /* si falla, la notificación sigue como no leída */ }
    refetch()
    refetchCount()
  }

  // Lleva al aviso o chat de la notificación (o a la lista si no tiene enlace)
  const handleClickNotif = async (e, n) => {
    e.preventDefault()
    onClose()
    navigate(rutaDeEnlace(rol, n.enlace) || notifRoute)
    try {
      await marcarLeida(n.id)
    } catch { /* la navegación ya ocurrió; solo no se marca como leída */ }
    refetchCount()
  }

  return (
    <div className="navbar__notif-dropdown">
      <div className="navbar__notif-drop-head">
        <span className="navbar__notif-drop-title">Notificaciones</span>
        <Link to={notifRoute} className="navbar__notif-drop-all" onClick={onClose}>
          Ver todas
        </Link>
      </div>

      {preview.length === 0 ? (
        <div className="navbar__notif-empty">
          <IconBell />
          <span>Sin notificaciones nuevas</span>
        </div>
      ) : (
        <div className="navbar__notif-list">
          {preview.map(n => {
            const cfg = TIPO_ICON[n.tipo] || TIPO_ICON.INFO
            return (
              <Link
                key={n.id}
                to={notifRoute}
                className="navbar__notif-item"
                onClick={(e) => handleClickNotif(e, n)}
              >
                <span className={`navbar__notif-item-icon navbar__notif-item-icon--${cfg.cls}`}>
                  <cfg.Icon />
                </span>
                <div className="navbar__notif-item-body">
                  <p className="navbar__notif-item-titulo">{n.titulo}</p>
                  <p className="navbar__notif-item-msg">{n.mensaje}</p>
                </div>
                <button
                  className="navbar__notif-item-btn"
                  onClick={(e) => handleLeer(e, n.id)}
                  title="Marcar leída"
                >
                  ✕
                </button>
              </Link>
            )
          })}
        </div>
      )}

      <Link to={notifRoute} className="navbar__notif-drop-footer" onClick={onClose}>
        Ir a notificaciones →
      </Link>
    </div>
  )
}

/* ── Navbar principal ── */
const Navbar = ({ onMenuClick }) => {
  const { user }         = useAuthContext()
  const { handleLogout } = useAuth()
  const [menuOpen,  setMenuOpen]  = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const menuRef  = useRef(null)
  const notifRef = useRef(null)

  // El contador lo mantiene al día el WebSocket (TiempoRealContext)
  const { contadores, refrescarContadores: refetchCount } = useTiempoReal()
  const count = contadores.notificaciones

  const initials = getInitials(user?.nombre)

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current  && !menuRef.current.contains(e.target))  setMenuOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const rutas        = RUTAS_POR_ROL[user?.rol] || {}
  const perfilRoute  = rutas.perfil         || '#'
  const notifRoute   = rutas.notificaciones || '#'
  const configRoute  = rutas.configuracion  || '#'

  return (
    <header className="navbar">

      <button
        type="button"
        className="navbar__hamburger"
        onClick={onMenuClick}
        aria-label="Abrir menú"
      >
        <Menu size={22} />
      </button>

      <div className="navbar__spacer">
        {user?.institucionNombre && (
          <span className="navbar__institucion">{user.institucionNombre}</span>
        )}
      </div>

      <div className="navbar__actions">

        {/* ── Campana ── */}
        <div className="navbar__notif-wrap" ref={notifRef}>
          <button
            type="button"
            className={`navbar__notif${notifOpen ? ' navbar__notif--active' : ''}`}
            onClick={() => setNotifOpen(o => !o)}
            aria-label="Notificaciones"
          >
            <IconBell />
            {count > 0 && (
              <span className="navbar__badge">{count > 9 ? '9+' : count}</span>
            )}
          </button>

          {notifOpen && (
            <NotifDropdown
              notifRoute={notifRoute}
              onClose={() => setNotifOpen(false)}
              refetchCount={refetchCount}
              rol={user?.rol}
            />
          )}
        </div>

        {/* ── Menú usuario ── */}
        <div className="navbar__user" ref={menuRef}>
          <button
            type="button"
            className="navbar__user-btn"
            onClick={() => setMenuOpen(o => !o)}
          >
            <div className="navbar__avatar">
              {user?.fotoPerfil
                ? <img src={user.fotoPerfil} alt="" className="navbar__avatar-img" />
                : initials}
            </div>
            <span className="navbar__user-name">{user?.nombre?.split(' ')[0]}</span>
            <ChevronDown
              size={14}
              className={`navbar__chevron${menuOpen ? ' open' : ''}`}
            />
          </button>

          {menuOpen && (
            <div className="navbar__dropdown">
              <div className="navbar__dropdown-header">
                <div className="navbar__dropdown-avatar">
                  {user?.fotoPerfil
                    ? <img src={user.fotoPerfil} alt="" className="navbar__dropdown-avatar-img" />
                    : initials}
                </div>
                <div>
                  <div className="navbar__dropdown-nombre">{user?.nombre}</div>
                  <div className="navbar__dropdown-email">{user?.email}</div>
                  <span className="navbar__dropdown-rol">{user?.rol}</span>
                </div>
              </div>

              <div className="navbar__dropdown-divider" />

              <Link
                to={perfilRoute}
                className="navbar__dropdown-item"
                onClick={() => setMenuOpen(false)}
              >
                <User size={14} /> Mi perfil
              </Link>

              <Link
                to={configRoute}
                className="navbar__dropdown-item"
                onClick={() => setMenuOpen(false)}
              >
                <Settings size={14} /> Configuración
              </Link>

              <div className="navbar__dropdown-divider" />

              <button
                type="button"
                className="navbar__dropdown-item danger"
                onClick={handleLogout}
              >
                <LogOut size={14} /> Cerrar sesión
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  )
}

export default Navbar