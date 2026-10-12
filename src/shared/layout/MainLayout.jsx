// src/shared/layout/MainLayout.jsx
// Estructura de las pantallas con sesión: barra superior, riel de navegación y área de trabajo.
// Las piezas que dependen de features (riel, barra, EduBot) llegan por ShellContext (ver app/layout/shell.jsx).
import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useShell } from './ShellContext'
import { activarTemaDelSistema } from '../utils/tema'
import './MainLayout.css'

const MainLayout = ({ children, title }) => {
  const { Sidebar, Navbar, Extras } = useShell()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const { pathname } = useLocation()
  const cerrarMenu = useCallback(() => setMenuAbierto(false), [])

  // El tema claro/oscuro solo rige con sesión: se aplica antes de pintar y se quita al salir del sistema
  useLayoutEffect(() => activarTemaDelSistema(), [])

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
    <div className="ds layout">
      <a className="layout__saltar" href="#contenido">Saltar al contenido</a>
      <Navbar title={title} onMenuClick={() => setMenuAbierto(true)} />
      <Sidebar isOpen={menuAbierto} onClose={cerrarMenu} onNavClick={cerrarMenu} />
      {menuAbierto && <div className="layout__fondo" onClick={cerrarMenu} aria-hidden="true" />}

      <main id="contenido" className="layout__main" tabIndex={-1}>
        {children}
      </main>

      {/* Widgets globales (EduBot para estudiantes): ver app/layout/shell.jsx */}
      <Extras />
    </div>
  )
}

export default MainLayout
