// src/components/layout/Navbar/Navbar.jsx
import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bell, ChevronDown, LogOut, User, Settings, Menu } from 'lucide-react'
import { useAuthContext } from '../../../features/auth/AuthContext'
import { useAuth } from '../../../features/auth/hooks/useAuth'
import { contarNoLeidas } from '../../../api/notificacionApi'
import useFetch from '../../../hooks/useFetch'
import './Navbar.css'

const NOTIF_ROUTE = {
  ESTUDIANTE:  '/estudiante/notificaciones',
  EMPRESA:     '/empresa/notificaciones',
  COORDINADOR: '/coordinador/notificaciones',
}
const PERFIL_ROUTE = {
  ESTUDIANTE:  '/estudiante/perfil',
  EMPRESA:     '/empresa/perfil',
  COORDINADOR: '/coordinador/perfil',
}

// onMenuClick viene de MainLayout — abre el drawer del sidebar en mobile
const Navbar = ({ title = 'EduTrack', onMenuClick }) => {
  const { user }         = useAuthContext()
  const { handleLogout } = useAuth()
  const [open, setOpen]  = useState(false)
  const menuRef          = useRef(null)

  const { data: noLeidas } = useFetch(contarNoLeidas)
  const count = noLeidas || 0

  const initials = user?.nombre
    ? user.nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  // Cierra el dropdown al hacer click fuera
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const perfilRoute = PERFIL_ROUTE[user?.rol] || '#'
  const notifRoute  = NOTIF_ROUTE[user?.rol]  || '#'

  return (
    <header className="navbar">

      {/* ── Botón hamburguesa — solo visible en mobile (< 1024px) via CSS ── */}
      <button
        type="button"
        className="navbar__hamburger"
        onClick={onMenuClick}
        aria-label="Abrir menú"
      >
        <Menu size={22} />
      </button>

      {/* ── Título de página ── */}
      <h2 className="navbar__title">{title}</h2>

      {/* ── Acciones ── */}
      <div className="navbar__actions">

        {/* Notificaciones */}
        <Link to={notifRoute} className="navbar__notif" title="Notificaciones">
          <Bell size={18} />
          {count > 0 && (
            <span className="navbar__badge">{count > 9 ? '9+' : count}</span>
          )}
        </Link>

        {/* Menú usuario */}
        <div className="navbar__user" ref={menuRef}>
          <button
            type="button"
            className="navbar__user-btn"
            onClick={() => setOpen(o => !o)}
          >
            <div className="navbar__avatar">
              {user?.fotoPerfil
                ? <img src={user.fotoPerfil} alt="" className="navbar__avatar-img" />
                : initials
              }
            </div>
            {/* El nombre se oculta en mobile via CSS */}
            <span className="navbar__user-name">
              {user?.nombre?.split(' ')[0]}
            </span>
            <ChevronDown
              size={14}
              className={`navbar__chevron${open ? ' open' : ''}`}
            />
          </button>

          {open && (
            <div className="navbar__dropdown">

              {/* Header con foto grande */}
              <div className="navbar__dropdown-header">
                <div className="navbar__dropdown-avatar">
                  {user?.fotoPerfil
                    ? <img src={user.fotoPerfil} alt="" className="navbar__dropdown-avatar-img" />
                    : initials
                  }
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
                onClick={() => setOpen(false)}
              >
                <User size={14} /> Mi perfil
              </Link>

              <Link
                to={perfilRoute}
                className="navbar__dropdown-item"
                onClick={() => setOpen(false)}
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