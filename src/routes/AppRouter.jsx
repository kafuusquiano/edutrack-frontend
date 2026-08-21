// Definición de rutas de la aplicación
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ROLES } from '../utils/constants'
import PrivateRoute from './PrivateRoute'

// Auth
import LoginForm    from '../features/auth/components/LoginForm'
import RegisterForm from '../features/auth/components/RegisterForm'

// Estudiante
import EstudianteDashboard from '../features/estudiante/pages/EstudianteDashboard'

// Empresa
import EmpresaDashboard from '../features/empresa/pages/EmpresaDashboard'

// Coordinador
import CoordinadorDashboard from '../features/coordinador/pages/CoordinadorDashboard'

// Solicitudes
import SolicitudesPage from '../features/solicitudes/pages/SolicitudesPage'

// Evaluaciones
import EvaluacionesPage from '../features/evaluaciones/pages/EvaluacionesPage'

// Reportes
import ReportesPage from '../features/reportes/pages/ReportesPage'

const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      {/* Públicas */}
      <Route path="/login"    element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />

      {/* Estudiante */}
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
      <Route path="/estudiante/evaluaciones" element={
        <PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}>
          <EvaluacionesPage />
        </PrivateRoute>
      }/>

      {/* Empresa */}
      <Route path="/empresa/dashboard" element={
        <PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}>
          <EmpresaDashboard />
        </PrivateRoute>
      }/>
      <Route path="/empresa/evaluaciones" element={
        <PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}>
          <EvaluacionesPage />
        </PrivateRoute>
      }/>

      {/* Coordinador */}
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
      <Route path="/coordinador/reportes" element={
        <PrivateRoute rolesPermitidos={[ROLES.COORDINADOR]}>
          <ReportesPage />
        </PrivateRoute>
      }/>

      {/* Redirect raíz */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </BrowserRouter>
)

export default AppRouter