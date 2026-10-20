// src/shared/layout/MainLayout.jsx
// Estructura de las pantallas con sesión: barra superior, riel de navegación y área de trabajo.
// Las piezas que dependen de features (riel, barra, EduBot) llegan por ShellContext (ver app/layout/shell.jsx).
// Los formularios (Dialogo) se abren como subpantalla en el área de trabajo: la pantalla se oculta sin perder su
// estado (filtros, búsqueda, scroll). Las confirmaciones, como panel arriba con la pantalla inactiva.
// Al final del área de trabajo, un pie con los enlaces legales y el selector de tema.
// Escritorio: al elegir una sección el riel se contrae a solo iconos y el área de trabajo ocupa ese ancho; su botón lo
// vuelve a expandir. El estado se recuerda en este navegador. Bajo 1024 px el riel sigue siendo un cajón.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useShell } from './ShellContext'
import { SubpantallaContext } from './SubpantallaContext'
import useTituloPagina from '../hooks/useTituloPagina'
import SelectorTema from '../ui/SelectorTema'
import './MainLayout.css'
import { t } from '../i18n'

const CLAVE_RIEL = 'edutrack-riel'
const leerRielContraido = () => {
  try { return localStorage.getItem(CLAVE_RIEL) === 'contraido' } catch { return false }
}

const MainLayout = ({ children, title }) => {
  const { Sidebar, Navbar, Extras } = useShell()
  useTituloPagina(title)
  const [menuAbierto, setMenuAbierto] = useState(false)
  const { pathname } = useLocation()
  const cerrarMenu = useCallback(() => setMenuAbierto(false), [])
  const [rielContraido, setRielContraido] = useState(leerRielContraido)
  const alternarRiel = useCallback(() => setRielContraido(c => !c), [])
  // Al elegir una sección: en móvil se cierra el cajón; en escritorio el riel se contrae a solo iconos
  const alNavegar = useCallback(() => {
    setMenuAbierto(false)
    if (window.innerWidth >= 1024) setRielContraido(true)
  }, [])
  useEffect(() => {
    try { localStorage.setItem(CLAVE_RIEL, rielContraido ? 'contraido' : 'expandido') } catch { /* solo en esta visita */ }
  }, [rielContraido])

  // Subpantallas abiertas: 'sub' oculta la pantalla; 'panel' (confirmación) la deja visible pero inactiva
  const [zona, setZona] = useState(null)
  const [abiertas, setAbiertas] = useState({ sub: 0, panel: 0 })
  const scrollPrevio = useRef(0)
  const abrir = useCallback((tipo) => {
    setAbiertas(a => {
      if (tipo === 'sub' && a.sub === 0) scrollPrevio.current = window.scrollY
      return { ...a, [tipo]: a[tipo] + 1 }
    })
    window.scrollTo({ top: 0 })
    return () => setAbiertas(a => ({ ...a, [tipo]: Math.max(0, a[tipo] - 1) }))
  }, [])
  const conSub = abiertas.sub > 0
  // Al volver a la pantalla, el scroll queda donde estaba
  useEffect(() => { if (!conSub) window.scrollTo({ top: scrollPrevio.current }) }, [conSub])
  const subpantalla = useMemo(() => ({ zona, titulo: title, abrir }), [zona, title, abrir])

  // El cajón se cierra al navegar y al pasar a escritorio
  useEffect(() => { setMenuAbierto(false) }, [pathname])
  useEffect(() => {
    const alRedimensionar = () => { if (window.innerWidth >= 1024) setMenuAbierto(false) }
    window.addEventListener('resize', alRedimensionar)
    return () => window.removeEventListener('resize', alRedimensionar)
  }, [])
  useEffect(() => {
    if (!menuAbierto) return
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previo }
  }, [menuAbierto])

  return (
    <div className={`ds layout${rielContraido ? ' layout--riel-contraido' : ''}`}>
      <a className="layout__saltar" href="#contenido">{t('Saltar al contenido')}</a>
      <Navbar title={title} onMenuClick={() => setMenuAbierto(true)} />
      <Sidebar isOpen={menuAbierto} onClose={cerrarMenu} onNavClick={alNavegar}
        contraido={rielContraido} onAlternar={alternarRiel} />
      {menuAbierto && <div className="layout__fondo" onClick={cerrarMenu} aria-hidden="true" />}

      <main id="contenido" className="layout__main" tabIndex={-1}>
        <SubpantallaContext.Provider value={subpantalla}>
          <div ref={setZona} className="layout__subpantallas" />
          <div className="layout__pantalla" hidden={conSub} inert={!conSub && abiertas.panel > 0 ? '' : undefined}>
            {children}
          </div>
        </SubpantallaContext.Provider>

        {/* Pie del área de trabajo, como el de vercel.com: enlaces legales y selector de tema compacto */}
        <footer className="layout__pie">
          <p className="layout__pie-legal">
            © {new Date().getFullYear()} EduTrack<span aria-hidden="true">·</span><Link to="/terminos">{t('Términos')}</Link><span aria-hidden="true">·</span><Link to="/privacidad">{t('Privacidad')}</Link>
          </p>
          <SelectorTema compacto />
        </footer>
      </main>

      {/* Widgets globales (EduBot para estudiantes): ver app/layout/shell.jsx */}
      <Extras />
    </div>
  )
}

export default MainLayout
