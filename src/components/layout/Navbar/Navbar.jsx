// src/components/layout/Navbar/Navbar.jsx
import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bell, ChevronDown, LogOut, User } from 'lucide-react'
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

const Navbar = ({ title = 'EduTrack' }) => {
  const { user }          = useAuthContext()
  const { handleLogout }  = useAuth()        // ← mismo handleLogout unificado
  const [open, setOpen]   = useState(false)
  const menuRef           = useRef(null)

  const { data: noLeidas } = useFetch(contarNoLeidas)
  const count = noLeidas || 0

  const initials = user?.nombre
    ? user.nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header className="navbar">
      <h2 className="navbar__title">{title}</h2>

      <div className="navbar__actions">

        {/* Notificaciones */}
        <Link to={NOTIF_ROUTE[user?.rol] || '#'} className="navbar__notif">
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
            <div className="navbar__avatar">{initials}</div>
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
              <div className="navbar__dropdown-header">
                <div className="navbar__dropdown-nombre">{user?.nombre}</div>
                <div className="navbar__dropdown-email">{user?.email}</div>
              </div>

              <Link
                to={PERFIL_ROUTE[user?.rol] || '#'}
                className="navbar__dropdown-item"
                onClick={() => setOpen(false)}
              >
                <User size={14} />
                Mi perfil
              </Link>

              <button
                type="button"
                className="navbar__dropdown-item danger"
                onClick={handleLogout}
              >
                <LogOut size={14} />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
