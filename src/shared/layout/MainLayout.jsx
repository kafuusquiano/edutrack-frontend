// src/shared/layout/MainLayout.jsx
import { useState, useEffect } from 'react'
import { useShell } from './ShellContext'
import './MainLayout.css'

const MainLayout = ({ children, title }) => {
  const { Sidebar, Navbar, Extras } = useShell()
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

      {/* Widgets globales (EduBot para estudiantes): ver app/layout/shell.jsx */}
      <Extras />

    </div>
  )
}

export default MainLayout