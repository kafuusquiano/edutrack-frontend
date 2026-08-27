// src/components/layout/MainLayout.jsx
import Sidebar from './Sidebar/Sidebar'
import Navbar  from './Navbar/Navbar'
import './MainLayout.css'

const MainLayout = ({ children, title }) => (
  <div className="layout">
    <Sidebar />
    <div className="layout__body">
      <Navbar title={title} />
      <main className="layout__main">
        {children}
      </main>
      <footer className="layout__footer">
        © 2026 EduTrack — Sistema de Gestión de Prácticas Preprofesionales · UTP
      </footer>
    </div>
  </div>
)

export default MainLayout