// src/components/layout/MainLayout.jsx
import { useState, useEffect } from 'react'
import Sidebar from './Sidebar/Sidebar'
import Navbar  from './Navbar/Navbar'
import './MainLayout.css'

const MainLayout = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Cierra el sidebar al ampliar la ventana a desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Bloquea scroll del body mientras el drawer está abierto
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [sidebarOpen])

  return (
    <div className="layout">

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* El overlay SOLO existe en el DOM cuando el drawer está abierto.
          Así es imposible que bloquee clicks cuando el sidebar está cerrado. */}
      {sidebarOpen && (
        <div
          className="layout__overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="layout__body">
        <Navbar
          title={title}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="layout__main">
          {children}
        </main>
        <footer className="layout__footer">
          © 2026 EduTrack — Sistema de Gestión de Prácticas Preprofesionales ·
        </footer>
      </div>

    </div>
  )
}

export default MainLayout