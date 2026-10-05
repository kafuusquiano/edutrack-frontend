// src/components/layout/MainLayout.jsx
import { useState, useEffect } from 'react'
import Sidebar    from './Sidebar/Sidebar'
import Navbar     from './Navbar/Navbar'
import ChatWidget from '../chat/ChatWidget'
import { useAuthContext } from '../../features/auth/AuthContext'
import { ROLES } from '../../utils/constants'
import './MainLayout.css'

const MainLayout = ({ children, title }) => {
  const { user } = useAuthContext()
  const [sidebarOpen,      setSidebarOpen]      = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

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

  const handleNavClick = () => {
    setSidebarOpen(false)
    if (window.innerWidth >= 1024) setSidebarCollapsed(true)
  }

  return (
    <div className="layout">

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(c => !c)}
        onNavClick={handleNavClick}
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

      {/* EduBot solo está disponible para estudiantes (el backend lo restringe igual) */}
      {user?.rol === ROLES.ESTUDIANTE && <ChatWidget />}

    </div>
  )
}

export default MainLayout