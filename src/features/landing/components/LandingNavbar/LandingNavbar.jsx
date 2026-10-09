// src/features/landing/components/LandingNavbar/LandingNavbar.jsx
import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import logo from '../../../../assets/images/logo-edutrack.png'
import './LandingNavbar.css'

const NAV_LINKS = [
  { label: 'Cómo funciona',   hash: '#como-funciona'   },
  { label: 'Estudiantes',     hash: '#roles'            },
  { label: 'Empresas',        hash: '#roles'            },
  { label: 'Funcionalidades', hash: '#funcionalidades'  },
  { label: 'Contacto',        to:   '/contacto'         },
]

const LandingNavbar = () => {
  const [open,      setOpen]      = useState(false)
  const [scrolled,  setScrolled]  = useState(false)
  const panelRef  = useRef(null)
  const location  = useLocation()
  const isLanding = location.pathname === '/'

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    const fn = (e) => {
      if (open && panelRef.current && !panelRef.current.contains(e.target))
        setOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [open])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // React Router no baja a la sección del enlace (/privacidad#cookies, /#roles desde Contacto)
  // ni vuelve arriba al cambiar de página: se hace aquí, presente en todas las páginas públicas
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0)
      return
    }
    // Espera un frame: la sección se pinta después de montar la página
    const id = requestAnimationFrame(() =>
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }))
    return () => cancelAnimationFrame(id)
  }, [location.pathname, location.hash])

  const href = (hash) => isLanding ? hash : `/${hash}`

  return (
    <>
      <nav
        className={`et-nav${scrolled ? ' et-nav--scrolled' : ''}`}
        role="navigation"
        aria-label="Navegación principal"
      >
        <div className="et-nav__inner">
          <Link to="/" className="et-nav__brand" aria-label="EduTrack — Inicio">
            <img src={logo} alt="" className="et-nav__logo" aria-hidden="true" />
            <span className="et-nav__name">Edu<em>Track</em></span>
          </Link>

          <ul className="et-nav__links" role="list">
            {NAV_LINKS.map(l => (
              <li key={l.label}>
                {l.to
                  ? <Link to={l.to} className="et-nav__link">{l.label}</Link>
                  : <a href={href(l.hash)} className="et-nav__link">{l.label}</a>
                }
              </li>
            ))}
          </ul>

          <div className="et-nav__actions">
            <Link to="/login"    className="et-nav__btn et-nav__btn--ghost">Iniciar sesión</Link>
            <Link to="/register" className="et-nav__btn et-nav__btn--solid">Registrarse</Link>
            <button
              className="et-nav__hamburger"
              onClick={() => setOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={open}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* Overlay */}
      <div
        className={`et-nav__overlay${open ? ' et-nav__overlay--show' : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* Panel móvil */}
      <div
        ref={panelRef}
        className={`et-nav__panel${open ? ' et-nav__panel--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menú de navegación"
      >
        <div className="et-nav__panel-head">
          <span className="et-nav__name">Edu<em>Track</em></span>
          <button className="et-nav__panel-close" onClick={() => setOpen(false)} aria-label="Cerrar menú">
            <X size={18} />
          </button>
        </div>
        <ul className="et-nav__panel-links" role="list">
          {NAV_LINKS.map(l => (
            <li key={l.label}>
              {l.to
                ? <Link to={l.to} className="et-nav__panel-link" onClick={() => setOpen(false)}>{l.label}</Link>
                : <a href={href(l.hash)} className="et-nav__panel-link" onClick={() => setOpen(false)}>{l.label}</a>
              }
            </li>
          ))}
        </ul>
        <div className="et-nav__panel-foot">
          <Link to="/login"    className="et-btn et-btn--ghost-dark et-btn--full" onClick={() => setOpen(false)}>Iniciar sesión</Link>
          <Link to="/register" className="et-btn et-btn--primary et-btn--full"    onClick={() => setOpen(false)}>Registrarse</Link>
        </div>
      </div>
    </>
  )
}

export default LandingNavbar