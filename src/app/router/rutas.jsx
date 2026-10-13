// Tabla de rutas: cada pantalla con su feature (para su límite de error), los roles que la ven y, si es
// opcional, el módulo que la activa (app.modulos.* en el backend). AppRouter la recorre.
// Las rutas de cada rol para enlaces (inicio, perfil...) están en config/rutasPorRol.js.
import { lazy } from 'react'
import { ROLES } from '../../config/constants'

import { ActivarCuenta, CompletarPerfilGoogle, ConfiguracionPage, LoginForm, RecuperarPassword, RegisterForm, Verificar2FA, VerificarEmail } from '../../features/auth'
import { ContactoPage, LandingPage, PrivacidadPage, TerminosPage } from '../../features/landing'

// Carga diferida: el código de cada feature se descarga la primera vez que se visita una de sus pantallas
// (el acceso y las páginas legales van en la carga inicial; la portada se descarga aparte por su animación)
const diferida = (cargar, nombre) => {
  const Pagina = lazy(() => cargar().then(m => ({ default: m[nombre] })))
  // Para precargar el código de la pantalla antes de que se visite (ver PrecargaPantallas)
  Pagina.precargar = cargar
  return Pagina
}

const AdminInstitucionPage = diferida(() => import('../../features/admin'), 'AdminInstitucionPage')
const AdminUsuariosPage = diferida(() => import('../../features/admin'), 'AdminUsuariosPage')
const AsistentePage = diferida(() => import('../../features/asistente'), 'AsistentePage')
const AvisosPage = diferida(() => import('../../features/avisos'), 'AvisosPage')
const CalendarioPage = diferida(() => import('../../features/calendario'), 'CalendarioPage')
const ConveniosPage = diferida(() => import('../../features/convenios'), 'ConveniosPage')
const TalentoPage = diferida(() => import('../../features/curriculum'), 'TalentoPage')
const CoordinadorDashboard = diferida(() => import('../../features/dashboard'), 'CoordinadorDashboard')
const EmpresaDashboard = diferida(() => import('../../features/dashboard'), 'EmpresaDashboard')
const EstudianteDashboard = diferida(() => import('../../features/dashboard'), 'EstudianteDashboard')
const DocumentosPage = diferida(() => import('../../features/documentos'), 'DocumentosPage')
const PracticantesPage = diferida(() => import('../../features/empresa'), 'PracticantesPage')
const SupervisoresPage = diferida(() => import('../../features/empresa'), 'SupervisoresPage')
const EvaluacionesPage = diferida(() => import('../../features/evaluaciones'), 'EvaluacionesPage')
const HorasPage = diferida(() => import('../../features/horas'), 'HorasPage')
const MensajesPage = diferida(() => import('../../features/mensajes'), 'MensajesPage')
const NotificacionesPage = diferida(() => import('../../features/notificaciones'), 'NotificacionesPage')
const OfertasPage = diferida(() => import('../../features/ofertas'), 'OfertasPage')
const PerfilAdminPage = diferida(() => import('../../features/perfil'), 'PerfilAdminPage')
const PerfilCoordinadorPage = diferida(() => import('../../features/perfil'), 'PerfilCoordinadorPage')
const PerfilEmpresaPage = diferida(() => import('../../features/perfil'), 'PerfilEmpresaPage')
const PerfilEstudiantePage = diferida(() => import('../../features/perfil'), 'PerfilEstudiantePage')
const PerfilSupervisorPage = diferida(() => import('../../features/perfil'), 'PerfilSupervisorPage')
const PlataformaPage = diferida(() => import('../../features/plataforma'), 'PlataformaPage')
const ReportesPage = diferida(() => import('../../features/reportes'), 'ReportesPage')
const RevisionPage = diferida(() => import('../../features/seguimiento'), 'RevisionPage')
const SeguimientoPage = diferida(() => import('../../features/seguimiento'), 'SeguimientoPage')
const VerificarConstanciaPage = diferida(() => import('../../features/seguimiento'), 'VerificarConstanciaPage')
const SolicitudesPage = diferida(() => import('../../features/solicitudes'), 'SolicitudesPage')

// Coordinador y administrador de institución comparten las pantallas de coordinación
const COORDINACION = [ROLES.COORDINADOR, ROLES.ADMIN_INSTITUCION]

/** Landing, páginas legales, verificación de constancias y flujos de acceso */
export const RUTAS_PUBLICAS = [
  { path: '/', Pagina: LandingPage, feature: 'landing' },
  { path: '/privacidad', Pagina: PrivacidadPage, feature: 'landing' },
  { path: '/terminos', Pagina: TerminosPage, feature: 'landing' },
  { path: '/contacto', Pagina: ContactoPage, feature: 'landing' },
  { path: '/verificar', Pagina: VerificarConstanciaPage, feature: 'seguimiento' },
  { path: '/verificar/:codigo', Pagina: VerificarConstanciaPage, feature: 'seguimiento' },
  { path: '/login', Pagina: LoginForm, feature: 'auth' },
  { path: '/register', Pagina: RegisterForm, feature: 'auth' },
  { path: '/recuperar-password', Pagina: RecuperarPassword, feature: 'auth' },
  { path: '/verificar-email', Pagina: VerificarEmail, feature: 'auth' },
  { path: '/verificar-2fa', Pagina: Verificar2FA, feature: 'auth' },
  { path: '/completar-perfil', Pagina: CompletarPerfilGoogle, feature: 'auth' },
  { path: '/activar-cuenta', Pagina: ActivarCuenta, feature: 'auth' },
]

/** Pantallas con sesión: roles permitidos y módulo opcional */
export const RUTAS_PRIVADAS = [
  { path: '/estudiante/dashboard', Pagina: EstudianteDashboard, feature: 'dashboard', roles: [ROLES.ESTUDIANTE] },
  { path: '/estudiante/perfil', Pagina: PerfilEstudiantePage, feature: 'perfil', roles: [ROLES.ESTUDIANTE] },
  { path: '/estudiante/solicitudes', Pagina: SolicitudesPage, feature: 'solicitudes', roles: [ROLES.ESTUDIANTE] },
  { path: '/estudiante/horas', Pagina: HorasPage, feature: 'horas', roles: [ROLES.ESTUDIANTE] },
  { path: '/estudiante/documentos', Pagina: DocumentosPage, feature: 'documentos', roles: [ROLES.ESTUDIANTE] },
  { path: '/estudiante/evaluaciones', Pagina: EvaluacionesPage, feature: 'evaluaciones', roles: [ROLES.ESTUDIANTE] },
  { path: '/estudiante/calendario', Pagina: CalendarioPage, feature: 'calendario', roles: [ROLES.ESTUDIANTE], modulo: 'calendario' },
  { path: '/estudiante/ofertas', Pagina: OfertasPage, feature: 'ofertas', roles: [ROLES.ESTUDIANTE], modulo: 'ofertas' },
  { path: '/estudiante/seguimiento', Pagina: SeguimientoPage, feature: 'seguimiento', roles: [ROLES.ESTUDIANTE] },
  { path: '/estudiante/avisos', Pagina: AvisosPage, feature: 'avisos', roles: [ROLES.ESTUDIANTE], modulo: 'avisos' },
  { path: '/estudiante/mensajes', Pagina: MensajesPage, feature: 'mensajes', roles: [ROLES.ESTUDIANTE], modulo: 'mensajes' },
  { path: '/estudiante/notificaciones', Pagina: NotificacionesPage, feature: 'notificaciones', roles: [ROLES.ESTUDIANTE] },
  { path: '/estudiante/asistente', Pagina: AsistentePage, feature: 'asistente', roles: [ROLES.ESTUDIANTE], modulo: 'asistente' },
  { path: '/estudiante/configuracion', Pagina: ConfiguracionPage, feature: 'auth', roles: [ROLES.ESTUDIANTE] },
  { path: '/empresa/dashboard', Pagina: EmpresaDashboard, feature: 'dashboard', roles: [ROLES.EMPRESA] },
  { path: '/empresa/perfil', Pagina: PerfilEmpresaPage, feature: 'perfil', roles: [ROLES.EMPRESA] },
  { path: '/empresa/practicantes', Pagina: PracticantesPage, feature: 'empresa', roles: [ROLES.EMPRESA] },
  { path: '/empresa/supervisores', Pagina: SupervisoresPage, feature: 'empresa', roles: [ROLES.EMPRESA] },
  { path: '/empresa/talento', Pagina: TalentoPage, feature: 'curriculum', roles: [ROLES.EMPRESA], modulo: 'talento' },
  { path: '/empresa/evaluaciones', Pagina: EvaluacionesPage, feature: 'evaluaciones', roles: [ROLES.EMPRESA] },
  { path: '/empresa/calendario', Pagina: CalendarioPage, feature: 'calendario', roles: [ROLES.EMPRESA], modulo: 'calendario' },
  { path: '/empresa/ofertas', Pagina: OfertasPage, feature: 'ofertas', roles: [ROLES.EMPRESA], modulo: 'ofertas' },
  { path: '/empresa/seguimiento', Pagina: SeguimientoPage, feature: 'seguimiento', roles: [ROLES.EMPRESA] },
  { path: '/empresa/revision', Pagina: RevisionPage, feature: 'seguimiento', roles: [ROLES.EMPRESA] },
  { path: '/empresa/avisos', Pagina: AvisosPage, feature: 'avisos', roles: [ROLES.EMPRESA], modulo: 'avisos' },
  { path: '/empresa/mensajes', Pagina: MensajesPage, feature: 'mensajes', roles: [ROLES.EMPRESA], modulo: 'mensajes' },
  { path: '/empresa/notificaciones', Pagina: NotificacionesPage, feature: 'notificaciones', roles: [ROLES.EMPRESA] },
  { path: '/empresa/configuracion', Pagina: ConfiguracionPage, feature: 'auth', roles: [ROLES.EMPRESA] },
  { path: '/supervisor/practicantes', Pagina: PracticantesPage, feature: 'empresa', roles: [ROLES.SUPERVISOR_EMPRESA] },
  { path: '/supervisor/evaluaciones', Pagina: EvaluacionesPage, feature: 'evaluaciones', roles: [ROLES.SUPERVISOR_EMPRESA] },
  { path: '/supervisor/calendario', Pagina: CalendarioPage, feature: 'calendario', roles: [ROLES.SUPERVISOR_EMPRESA], modulo: 'calendario' },
  { path: '/supervisor/seguimiento', Pagina: SeguimientoPage, feature: 'seguimiento', roles: [ROLES.SUPERVISOR_EMPRESA] },
  { path: '/supervisor/revision', Pagina: RevisionPage, feature: 'seguimiento', roles: [ROLES.SUPERVISOR_EMPRESA] },
  { path: '/supervisor/avisos', Pagina: AvisosPage, feature: 'avisos', roles: [ROLES.SUPERVISOR_EMPRESA], modulo: 'avisos' },
  { path: '/supervisor/mensajes', Pagina: MensajesPage, feature: 'mensajes', roles: [ROLES.SUPERVISOR_EMPRESA], modulo: 'mensajes' },
  { path: '/supervisor/notificaciones', Pagina: NotificacionesPage, feature: 'notificaciones', roles: [ROLES.SUPERVISOR_EMPRESA] },
  { path: '/supervisor/perfil', Pagina: PerfilSupervisorPage, feature: 'perfil', roles: [ROLES.SUPERVISOR_EMPRESA] },
  { path: '/supervisor/configuracion', Pagina: ConfiguracionPage, feature: 'auth', roles: [ROLES.SUPERVISOR_EMPRESA] },
  { path: '/coordinador/dashboard', Pagina: CoordinadorDashboard, feature: 'dashboard', roles: COORDINACION },
  { path: '/coordinador/perfil', Pagina: PerfilCoordinadorPage, feature: 'perfil', roles: COORDINACION },
  { path: '/coordinador/solicitudes', Pagina: SolicitudesPage, feature: 'solicitudes', roles: COORDINACION },
  { path: '/coordinador/convenios', Pagina: ConveniosPage, feature: 'convenios', roles: COORDINACION },
  { path: '/coordinador/reportes', Pagina: ReportesPage, feature: 'reportes', roles: COORDINACION },
  { path: '/coordinador/calendario', Pagina: CalendarioPage, feature: 'calendario', roles: COORDINACION, modulo: 'calendario' },
  { path: '/coordinador/ofertas', Pagina: OfertasPage, feature: 'ofertas', roles: COORDINACION, modulo: 'ofertas' },
  { path: '/coordinador/seguimiento', Pagina: SeguimientoPage, feature: 'seguimiento', roles: COORDINACION },
  { path: '/coordinador/revision', Pagina: RevisionPage, feature: 'seguimiento', roles: COORDINACION },
  { path: '/coordinador/avisos', Pagina: AvisosPage, feature: 'avisos', roles: COORDINACION, modulo: 'avisos' },
  { path: '/coordinador/mensajes', Pagina: MensajesPage, feature: 'mensajes', roles: COORDINACION, modulo: 'mensajes' },
  { path: '/coordinador/notificaciones', Pagina: NotificacionesPage, feature: 'notificaciones', roles: COORDINACION },
  { path: '/coordinador/configuracion', Pagina: ConfiguracionPage, feature: 'auth', roles: COORDINACION },
  { path: '/admin/usuarios', Pagina: AdminUsuariosPage, feature: 'admin', roles: [ROLES.ADMIN_INSTITUCION] },
  { path: '/admin/institucion', Pagina: AdminInstitucionPage, feature: 'admin', roles: [ROLES.ADMIN_INSTITUCION] },
  { path: '/admin/perfil', Pagina: PerfilAdminPage, feature: 'perfil', roles: [ROLES.ADMIN_INSTITUCION] },
  { path: '/plataforma/instituciones', Pagina: PlataformaPage, feature: 'plataforma', roles: [ROLES.PLATAFORMA] },
  { path: '/plataforma/configuracion', Pagina: ConfiguracionPage, feature: 'auth', roles: [ROLES.PLATAFORMA] },
]
