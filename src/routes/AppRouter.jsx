// Definición de rutas de la aplicación
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ROLES } from '../utils/constants'
import PrivateRoute from './PrivateRoute'

// Auth
import LoginForm    from '../features/auth/components/LoginForm'
import RegisterForm from '../features/auth/components/RegisterForm'

// Estudiante
import EstudianteDashboard from '../features/estudiante/pages/EstudianteDashboard'
import HorasPage           from '../features/estudiante/pages/HorasPage'
import DocumentosPage      from '../features/estudiante/pages/DocumentosPage'

// Empresa
import EmpresaDashboard  from '../features/empresa/pages/EmpresaDashboard'
import PracticantesPage  from '../features/empresa/pages/PracticantesPage'

// Coordinador
import CoordinadorDashboard from '../features/coordinador/pages/CoordinadorDashboard'
import ConveniosPage        from '../features/coordinador/pages/ConveniosPage'

// Compartidas
import SolicitudesPage  from '../features/solicitudes/pages/SolicitudesPage'
import EvaluacionesPage from '../features/evaluaciones/pages/EvaluacionesPage'
import ReportesPage     from '../features/reportes/pages/ReportesPage'

// Notificaciones
import NotificacionesPage from '../features/notificaciones/pages/NotificacionesPage' 

const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      {/* Públicas */}
      <Route path="/login"    element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />

      {/* ── ESTUDIANTE ── */}
      <Route path="/estudiante/dashboard" element={
        <PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}>
          <EstudianteDashboard />
        </PrivateRoute>
      }/>
      <Route path="/estudiante/solicitudes" element={
        <PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}>
          <SolicitudesPage />
        </PrivateRoute>
      }/>
      <Route path="/estudiante/horas" element={
        <PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}>
          <HorasPage />
        </PrivateRoute>
      }/>
      <Route path="/estudiante/documentos" element={
        <PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}>
          <DocumentosPage />
        </PrivateRoute>
      }/>
      <Route path="/estudiante/evaluaciones" element={
        <PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}>
          <EvaluacionesPage />
        </PrivateRoute>
      }/>

      {/* ── EMPRESA ── */}
      <Route path="/empresa/dashboard" element={
        <PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}>
          <EmpresaDashboard />
        </PrivateRoute>
      }/>
      <Route path="/empresa/practicantes" element={
        <PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}>
          <PracticantesPage />
        </PrivateRoute>
      }/>
      <Route path="/empresa/evaluaciones" element={
        <PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}>
          <EvaluacionesPage />
        </PrivateRoute>
      }/>

      {/* ── COORDINADOR ── */}
      <Route path="/coordinador/dashboard" element={
        <PrivateRoute rolesPermitidos={[ROLES.COORDINADOR]}>
          <CoordinadorDashboard />
        </PrivateRoute>
      }/>
      <Route path="/coordinador/solicitudes" element={
        <PrivateRoute rolesPermitidos={[ROLES.COORDINADOR]}>
          <SolicitudesPage />
        </PrivateRoute>
      }/>
      <Route path="/coordinador/convenios" element={
        <PrivateRoute rolesPermitidos={[ROLES.COORDINADOR]}>
          <ConveniosPage />
        </PrivateRoute>
      }/>
      <Route path="/coordinador/reportes" element={
        <PrivateRoute rolesPermitidos={[ROLES.COORDINADOR]}>
          <ReportesPage />
        </PrivateRoute>
      }/>


      {/* Notificaciones — todos los roles */}
      <Route path="/estudiante/notificaciones" element={
        <PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}>
          <NotificacionesPage />
        </PrivateRoute>
      }/>
      <Route path="/empresa/notificaciones" element={
        <PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}>
          <NotificacionesPage />
        </PrivateRoute>
      }/>
      <Route path="/coordinador/notificaciones" element={
        <PrivateRoute rolesPermitidos={[ROLES.COORDINADOR]}>
          <NotificacionesPage />
        </PrivateRoute>
      }/>
      {/* Redirect */}
      <Route path="/"  element={<Navigate to="/login" replace />} />
      <Route path="*"  element={<Navigate to="/login" replace />} />
    </Routes>
  </BrowserRouter>
)

export default AppRouter