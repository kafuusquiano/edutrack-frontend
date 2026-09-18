// src/components/layout/MainLayout.jsx
import { useState, useEffect } from 'react'
import Sidebar    from './Sidebar/Sidebar'
import Navbar     from './Navbar/Navbar'
import ChatWidget from '../chat/ChatWidget'
import './MainLayout.css'

// `title` se mantiene como prop opcional por compatibilidad hacia atrás,
// pero Navbar ya lo deriva de la ruta — no es necesario pasarlo.
const MainLayout = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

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

      <ChatWidget />

    </div>
  )
}

export default MainLayout