// Barra de las páginas públicas: marca, enlaces a secciones de la portada, acceso y menú móvil (diálogo con foco atrapado)
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import logo from '../../../../assets/images/logo-edutrack.png'

const ENLACES = [
  { etiqueta: 'Cómo funciona',   hash: '#como-funciona' },
  { etiqueta: 'Para cada parte', hash: '#partes' },
  { etiqueta: 'Funcionalidades', hash: '#funcionalidades' },
  { etiqueta: 'Contacto',        to: '/contacto' },
]

const NavPublica = () => {
  const [abierto, setAbierto] = useState(false)
  const [conSombra, setConSombra] = useState(false)
  const panel = useRef(null)
  const boton = useRef(null)
  const location = useLocation()
  const enPortada = location.pathname === '/'

  useEffect(() => {
    const fn = () => setConSombra(window.scrollY > 8)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // React Router no baja a la sección del enlace (/privacidad#cookies, /#partes desde Contacto)
  // ni vuelve arriba al cambiar de página: se hace aquí, presente en todas las páginas públicas
  useEffect(() => {
    if (!location.hash) { window.scrollTo(0, 0); return undefined }
    // En la portada lo hace ella (useAnimacionesPortada): mide las escenas fijas y la barra antes de bajar
    if (location.pathname === '/') return undefined
    const id = requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }))
    return () => cancelAnimationFrame(id)
  }, [location.pathname, location.hash])

  // Menú móvil: bloquea el fondo, Escape cierra, Tab no sale del panel y el foco vuelve al botón
  useEffect(() => {
    if (!abierto) return undefined
    document.body.style.overflow = 'hidden'
    const enfocables = () => [...panel.current.querySelectorAll('a, button')]
    enfocables()[0]?.focus()
    const alTeclear = (e) => {
      if (e.key === 'Escape') { setAbierto(false); return }
      if (e.key !== 'Tab') return
      const els = enfocables(); const primero = els[0]; const ultimo = els[els.length - 1]
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus() }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus() }
    }
    document.addEventListener('keydown', alTeclear)
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', alTeclear); boton.current?.focus() }
  }, [abierto])

  const destino = (e) => (e.to ? e.to : enPortada ? e.hash : `/${e.hash}`)
  const Enlace = ({ e, className, onClick }) => (e.to
    ? <Link to={e.to} className={className} onClick={onClick}>{e.etiqueta}</Link>
    : <a href={destino(e)} className={className} onClick={onClick}>{e.etiqueta}</a>)

  return (
    <>
      <header className={`pub-nav${conSombra ? ' es-flotante' : ''}`}>
        <div className="pub-contenedor pub-nav__fila">
          <Link to="/" className="pub-nav__marca" aria-label="EduTrack, inicio"><img src={logo} alt="" width="512" height="468" /><span>EduTrack</span></Link>
          <nav aria-label="Principal" className="pub-nav__enlaces">
            <ul>{ENLACES.map(e => <li key={e.etiqueta}><Enlace e={e} className="pub-nav__enlace" /></li>)}</ul>
          </nav>
          <div className="pub-nav__acciones">
            <Link to="/login" className="pub-boton pub-boton--texto pub-nav__solo-escritorio">Iniciar sesión</Link>
            <Link to="/register" className="pub-boton pub-boton--primario">Crear cuenta</Link>
            <button ref={boton} type="button" className="pub-nav__menu" onClick={() => setAbierto(true)}
              aria-label="Abrir menú" aria-expanded={abierto} aria-controls="pub-menu">
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {abierto && <div className="pub-cajon__fondo" onClick={() => setAbierto(false)} aria-hidden="true" />}
      <div id="pub-menu" ref={panel} className={`pub-cajon${abierto ? ' es-abierto' : ''}`}
        role="dialog" aria-modal="true" aria-label="Menú" hidden={!abierto}>
        <div className="pub-cajon__cabecera">
          <span className="pub-cajon__marca"><img src={logo} alt="" width="512" height="468" />EduTrack</span>
          <button type="button" className="pub-nav__menu" onClick={() => setAbierto(false)} aria-label="Cerrar menú"><X size={22} /></button>
        </div>
        <ul className="pub-cajon__enlaces">
          {ENLACES.map(e => <li key={e.etiqueta}><Enlace e={e} className="pub-cajon__enlace" onClick={() => setAbierto(false)} /></li>)}
        </ul>
        <div className="pub-cajon__pie">
          <Link to="/login" className="pub-boton pub-boton--secundario" onClick={() => setAbierto(false)}>Iniciar sesión</Link>
          <Link to="/register" className="pub-boton pub-boton--primario" onClick={() => setAbierto(false)}>Crear cuenta</Link>
        </div>
      </div>
    </>
  )
}

export default NavPublica
