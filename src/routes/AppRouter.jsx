// src/routes/AppRouter.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ROLES } from '../utils/constants'
import PrivateRoute from './PrivateRoute'

// Auth
import LoginForm             from '../features/auth/components/LoginForm'
import RegisterForm          from '../features/auth/components/RegisterForm'
import RecuperarPassword     from '../features/auth/components/RecuperarPassword'
import VerificarEmail        from '../features/auth/components/VerificarEmail'
import Verificar2FA          from '../features/auth/components/Verificar2FA'
import CompletarPerfilGoogle from '../features/auth/components/CompletarPerfilGoogle'
import ActivarCuenta         from '../features/auth/components/ActivarCuenta'

// Landing
import LandingPage    from '../features/landing/LandingPage'
import PrivacidadPage from '../features/landing/pages/PrivacidadPage'
import TerminosPage   from '../features/landing/pages/TerminosPage'
import ContactoPage   from '../features/landing/pages/ContactoPage'

// Perfiles
import PerfilEstudiantePage  from '../features/perfil/pages/PerfilEstudiantePage'
import PerfilEmpresaPage     from '../features/perfil/pages/PerfilEmpresaPage'
import PerfilSupervisorPage  from '../features/perfil/pages/PerfilSupervisorPage'
import PerfilCoordinadorPage from '../features/perfil/pages/PerfilCoordinadorPage'
import PerfilAdminPage       from '../features/perfil/pages/PerfilAdminPage'
import ConfiguracionPage from '../features/auth/components/ConfiguracionPage'

// Estudiante
import EstudianteDashboard from '../features/estudiante/pages/EstudianteDashboard'
import HorasPage           from '../features/estudiante/pages/HorasPage'
import DocumentosPage      from '../features/estudiante/pages/DocumentosPage'

// Empresa
import EmpresaDashboard from '../features/empresa/pages/EmpresaDashboard'
import PracticantesPage from '../features/empresa/pages/PracticantesPage'
import SupervisoresPage from '../features/empresa/pages/SupervisoresPage'
import TalentoPage      from '../features/talento/pages/TalentoPage'

// Coordinador
import CoordinadorDashboard from '../features/coordinador/pages/CoordinadorDashboard'
import ConveniosPage        from '../features/coordinador/pages/ConveniosPage'

// Administrador de institución
import AdminUsuariosPage    from '../features/admin/pages/AdminUsuariosPage'
import AdminInstitucionPage from '../features/admin/pages/AdminInstitucionPage'

// Compartidas
import SolicitudesPage    from '../features/solicitudes/pages/SolicitudesPage'
import EvaluacionesPage   from '../features/evaluaciones/pages/EvaluacionesPage'
import ReportesPage       from '../features/reportes/pages/ReportesPage'
import NotificacionesPage from '../features/notificaciones/pages/NotificacionesPage'
import AvisosPage         from '../features/avisos/pages/AvisosPage'
import MensajesPage       from '../features/mensajes/pages/MensajesPage'
import SeguimientoPage    from '../features/seguimiento/pages/SeguimientoPage'
import RevisionPage       from '../features/seguimiento/pages/RevisionPage'
import VerificarConstanciaPage from '../features/seguimiento/pages/VerificarConstanciaPage'
import PlataformaPage     from '../features/plataforma/pages/PlataformaPage'
import OfertasPage        from '../features/ofertas/pages/OfertasPage'
import CalendarioPage     from '../features/calendario/pages/CalendarioPage'

// Asistente IA — solo ESTUDIANTE
import AsistentePage from '../features/asistente/pages/AsistentePage'

// Coordinador y administrador de institución comparten las pantallas de coordinación
const COORDINACION = [ROLES.COORDINADOR, ROLES.ADMIN_INSTITUCION]

const AppRouter = () => (
  <BrowserRouter>
    <Routes>

      {/* ── Landing y páginas públicas ── */}
      <Route path="/"           element={<LandingPage />} />
      <Route path="/privacidad" element={<PrivacidadPage />} />
      <Route path="/terminos"   element={<TerminosPage />} />
      <Route path="/contacto"   element={<ContactoPage />} />
      <Route path="/verificar"         element={<VerificarConstanciaPage />} />
      <Route path="/verificar/:codigo" element={<VerificarConstanciaPage />} />

      {/* ── Auth ── */}
      <Route path="/login"              element={<LoginForm />} />
      <Route path="/register"           element={<RegisterForm />} />
      <Route path="/recuperar-password" element={<RecuperarPassword />} />
      <Route path="/verificar-email"    element={<VerificarEmail />} />
      <Route path="/verificar-2fa"      element={<Verificar2FA />} />
      <Route path="/completar-perfil"   element={<CompletarPerfilGoogle />} />
      <Route path="/activar-cuenta"     element={<ActivarCuenta />} />

      {/* ── ESTUDIANTE ── */}
      <Route path="/estudiante/dashboard"      element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><EstudianteDashboard /></PrivateRoute>} />
      <Route path="/estudiante/perfil"         element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><PerfilEstudiantePage /></PrivateRoute>} />
      <Route path="/estudiante/solicitudes"    element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><SolicitudesPage /></PrivateRoute>} />
      <Route path="/estudiante/horas"          element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><HorasPage /></PrivateRoute>} />
      <Route path="/estudiante/documentos"     element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><DocumentosPage /></PrivateRoute>} />
      <Route path="/estudiante/evaluaciones"   element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><EvaluacionesPage /></PrivateRoute>} />
      <Route path="/estudiante/calendario"  element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><CalendarioPage /></PrivateRoute>} />
      <Route path="/estudiante/ofertas"     element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><OfertasPage /></PrivateRoute>} />
      <Route path="/estudiante/seguimiento" element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><SeguimientoPage /></PrivateRoute>} />
      <Route path="/estudiante/avisos"   element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><AvisosPage /></PrivateRoute>} />
      <Route path="/estudiante/mensajes" element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><MensajesPage /></PrivateRoute>} />
      <Route path="/estudiante/notificaciones" element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><NotificacionesPage /></PrivateRoute>} />
      <Route path="/estudiante/asistente"      element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><AsistentePage /></PrivateRoute>} />
      <Route path="/estudiante/configuracion"  element={<PrivateRoute rolesPermitidos={[ROLES.ESTUDIANTE]}><ConfiguracionPage /></PrivateRoute>} />

      {/* ── EMPRESA ── */}
      <Route path="/empresa/dashboard"      element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><EmpresaDashboard /></PrivateRoute>} />
      <Route path="/empresa/perfil"         element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><PerfilEmpresaPage /></PrivateRoute>} />
      <Route path="/empresa/practicantes"   element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><PracticantesPage /></PrivateRoute>} />
      <Route path="/empresa/supervisores"   element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><SupervisoresPage /></PrivateRoute>} />
      <Route path="/empresa/talento"        element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><TalentoPage /></PrivateRoute>} />
      <Route path="/empresa/evaluaciones"   element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><EvaluacionesPage /></PrivateRoute>} />
      <Route path="/empresa/calendario"  element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><CalendarioPage /></PrivateRoute>} />
      <Route path="/empresa/ofertas"     element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><OfertasPage /></PrivateRoute>} />
      <Route path="/empresa/seguimiento" element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><SeguimientoPage /></PrivateRoute>} />
      <Route path="/empresa/revision"    element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><RevisionPage /></PrivateRoute>} />
      <Route path="/empresa/avisos"   element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><AvisosPage /></PrivateRoute>} />
      <Route path="/empresa/mensajes" element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><MensajesPage /></PrivateRoute>} />
      <Route path="/empresa/notificaciones" element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><NotificacionesPage /></PrivateRoute>} />
      <Route path="/empresa/configuracion"  element={<PrivateRoute rolesPermitidos={[ROLES.EMPRESA]}><ConfiguracionPage /></PrivateRoute>} />

      {/* ── SUPERVISOR DE EMPRESA ── */}
      <Route path="/supervisor/practicantes"   element={<PrivateRoute rolesPermitidos={[ROLES.SUPERVISOR_EMPRESA]}><PracticantesPage /></PrivateRoute>} />
      <Route path="/supervisor/evaluaciones"   element={<PrivateRoute rolesPermitidos={[ROLES.SUPERVISOR_EMPRESA]}><EvaluacionesPage /></PrivateRoute>} />
      <Route path="/supervisor/calendario"  element={<PrivateRoute rolesPermitidos={[ROLES.SUPERVISOR_EMPRESA]}><CalendarioPage /></PrivateRoute>} />
      <Route path="/supervisor/seguimiento" element={<PrivateRoute rolesPermitidos={[ROLES.SUPERVISOR_EMPRESA]}><SeguimientoPage /></PrivateRoute>} />
      <Route path="/supervisor/revision"    element={<PrivateRoute rolesPermitidos={[ROLES.SUPERVISOR_EMPRESA]}><RevisionPage /></PrivateRoute>} />
      <Route path="/supervisor/avisos"   element={<PrivateRoute rolesPermitidos={[ROLES.SUPERVISOR_EMPRESA]}><AvisosPage /></PrivateRoute>} />
      <Route path="/supervisor/mensajes" element={<PrivateRoute rolesPermitidos={[ROLES.SUPERVISOR_EMPRESA]}><MensajesPage /></PrivateRoute>} />
      <Route path="/supervisor/notificaciones" element={<PrivateRoute rolesPermitidos={[ROLES.SUPERVISOR_EMPRESA]}><NotificacionesPage /></PrivateRoute>} />
      <Route path="/supervisor/perfil"         element={<PrivateRoute rolesPermitidos={[ROLES.SUPERVISOR_EMPRESA]}><PerfilSupervisorPage /></PrivateRoute>} />
      <Route path="/supervisor/configuracion"  element={<PrivateRoute rolesPermitidos={[ROLES.SUPERVISOR_EMPRESA]}><ConfiguracionPage /></PrivateRoute>} />

      {/* ── COORDINADOR ── */}
      <Route path="/coordinador/dashboard"      element={<PrivateRoute rolesPermitidos={COORDINACION}><CoordinadorDashboard /></PrivateRoute>} />
      <Route path="/coordinador/perfil"         element={<PrivateRoute rolesPermitidos={COORDINACION}><PerfilCoordinadorPage /></PrivateRoute>} />
      <Route path="/coordinador/solicitudes"    element={<PrivateRoute rolesPermitidos={COORDINACION}><SolicitudesPage /></PrivateRoute>} />
      <Route path="/coordinador/convenios"      element={<PrivateRoute rolesPermitidos={COORDINACION}><ConveniosPage /></PrivateRoute>} />
      <Route path="/coordinador/reportes"       element={<PrivateRoute rolesPermitidos={COORDINACION}><ReportesPage /></PrivateRoute>} />
      <Route path="/coordinador/calendario"  element={<PrivateRoute rolesPermitidos={COORDINACION}><CalendarioPage /></PrivateRoute>} />
      <Route path="/coordinador/ofertas"     element={<PrivateRoute rolesPermitidos={COORDINACION}><OfertasPage /></PrivateRoute>} />
      <Route path="/coordinador/seguimiento" element={<PrivateRoute rolesPermitidos={COORDINACION}><SeguimientoPage /></PrivateRoute>} />
      <Route path="/coordinador/revision"    element={<PrivateRoute rolesPermitidos={COORDINACION}><RevisionPage /></PrivateRoute>} />
      <Route path="/coordinador/avisos"   element={<PrivateRoute rolesPermitidos={COORDINACION}><AvisosPage /></PrivateRoute>} />
      <Route path="/coordinador/mensajes" element={<PrivateRoute rolesPermitidos={COORDINACION}><MensajesPage /></PrivateRoute>} />
      <Route path="/coordinador/notificaciones" element={<PrivateRoute rolesPermitidos={COORDINACION}><NotificacionesPage /></PrivateRoute>} />
      <Route path="/coordinador/configuracion"  element={<PrivateRoute rolesPermitidos={COORDINACION}><ConfiguracionPage /></PrivateRoute>} />

      {/* ── ADMINISTRADOR DE INSTITUCIÓN ── */}
      <Route path="/admin/usuarios"    element={<PrivateRoute rolesPermitidos={[ROLES.ADMIN_INSTITUCION]}><AdminUsuariosPage /></PrivateRoute>} />
      <Route path="/admin/institucion" element={<PrivateRoute rolesPermitidos={[ROLES.ADMIN_INSTITUCION]}><AdminInstitucionPage /></PrivateRoute>} />
      <Route path="/admin/perfil"      element={<PrivateRoute rolesPermitidos={[ROLES.ADMIN_INSTITUCION]}><PerfilAdminPage /></PrivateRoute>} />

      {/* Cualquier ruta desconocida → Landing */}
      {/* Plataforma (dueño del servicio) */}
      <Route path="/plataforma/instituciones" element={<PrivateRoute rolesPermitidos={[ROLES.PLATAFORMA]}><PlataformaPage /></PrivateRoute>} />
      <Route path="/plataforma/configuracion" element={<PrivateRoute rolesPermitidos={[ROLES.PLATAFORMA]}><ConfiguracionPage /></PrivateRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  </BrowserRouter>
)

export default AppRouter