// src/features/landing/components/LandingNavbar/LandingNavbar.jsx
import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import logo from '../../../../assets/images/logo-edutrack.png'
import './LandingNavbar.css'

const navLinks = [
  { label: 'Cómo funciona', hash: '#como-funciona' },
  { label: 'Estudiantes',   hash: '#roles' },
  { label: 'Empresas',      hash: '#roles' },
  { label: 'Funcionalidades', hash: '#funcionalidades' },
]

const LandingNavbar = () => {
  const [open,     setOpen]     = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const panelRef   = useRef(null)
  const location   = useLocation()
  const isLanding  = location.pathname === '/'

  /* scroll effect */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* cerrar panel al click afuera */
  useEffect(() => {
    const handler = (e) => {
      if (open && panelRef.current && !panelRef.current.contains(e.target))
        setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  /* bloquear scroll cuando panel abierto */
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const href = (hash) => isLanding ? hash : `/${hash}`

  return (
    <>
      <nav className={`lnav${scrolled ? ' lnav--scrolled' : ''}`} role="navigation" aria-label="Navegación principal">
        <div className="lnav__inner">

          {/* Marca */}
          <Link to="/" className="lnav__brand" aria-label="EduTrack — Inicio">
            <img src={logo} alt="" className="lnav__logo" aria-hidden="true" />
            <span className="lnav__name">Edu<em>Track</em></span>
          </Link>

          {/* Links desktop */}
          <ul className="lnav__links" role="list">
            {navLinks.map(l => (
              <li key={l.label}>
                <a href={href(l.hash)} className="lnav__link">{l.label}</a>
              </li>
            ))}
            <li>
              <Link to="/contacto" className="lnav__link">Contacto</Link>
            </li>
          </ul>

          {/* Acciones desktop */}
          <div className="lnav__actions">
            <Link to="/login"    className="lnav__btn lnav__btn--ghost">Iniciar sesión</Link>
            <Link to="/register" className="lnav__btn lnav__btn--solid">Registrarse</Link>
            <button
              className="lnav__hamburger"
              onClick={() => setOpen(true)}
              aria-label="Abrir menú de navegación"
              aria-expanded={open}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>

        </div>
      </nav>

      {/* Overlay */}
      <div
        className={`lnav__overlay${open ? ' lnav__overlay--show' : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* Panel móvil */}
      <div
        ref={panelRef}
        className={`lnav__panel${open ? ' lnav__panel--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menú de navegación"
      >
        <div className="lnav__panel-head">
          <span className="lnav__name lnav__name--panel">Edu<em>Track</em></span>
          <button
            className="lnav__panel-close"
            onClick={() => setOpen(false)}
            aria-label="Cerrar menú"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navegación móvil">
          <ul className="lnav__panel-links" role="list">
            {navLinks.map(l => (
              <li key={l.label}>
                <a
                  href={href(l.hash)}
                  className="lnav__panel-link"
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <Link
                to="/contacto"
                className="lnav__panel-link"
                onClick={() => setOpen(false)}
              >
                Contacto
              </Link>
            </li>
          </ul>
        </nav>

        <div className="lnav__panel-foot">
          <Link to="/login"    className="lnav__btn lnav__btn--ghost lnav__btn--full" onClick={() => setOpen(false)}>
            Iniciar sesión
          </Link>
          <Link to="/register" className="lnav__btn lnav__btn--solid lnav__btn--full" onClick={() => setOpen(false)}>
            Registrarse
          </Link>
        </div>
      </div>
    </>
  )
}

export default LandingNavbar