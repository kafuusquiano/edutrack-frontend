// src/app/layout/Navbar/Navbar.jsx
// Barra superior: marca e institución, campana con las últimas notificaciones y menú de la cuenta
// con la franja del rol (Fotocheck institucional). Bajo 1024 px abre el cajón de navegación.
import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, LogOut, User, Settings, Menu, Info, CircleAlert, CheckCircle2, X } from 'lucide-react'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { RUTAS_POR_ROL, rutaDeEnlace, rutaInicio } from '../../../config/rutasPorRol'
import { ETIQUETA_ROL } from '../../../config/etiquetas'
import { useEventosTiempoReal, useTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { useAuth } from '../../../features/auth'
import { getMisNotificaciones, marcarLeida } from '../../../features/notificaciones'
import useFetch from '../../../shared/hooks/useFetch'
import { Avatar, BandaRol, Contador } from '../../../shared/ui'
import logo from '../../../assets/images/logo-edutrack.png'
import './Navbar.css'
import { t } from '../../../shared/i18n'

const TIPO = {
  INFO:   { Icon: Info,          tono: 'info' },
  ALERTA: { Icon: CircleAlert, tono: 'pendiente' },
  EXITO:  { Icon: CheckCircle2,  tono: 'ok' },
}

/** Cierra un menú desplegable al hacer clic fuera o pulsar Escape (devolviendo el foco al botón) */
const useDesplegable = () => {
  const [abierto, setAbierto] = useState(false)
  const caja = useRef(null)
  const boton = useRef(null)
  useEffect(() => {
    if (!abierto) return
    const fuera = (e) => { if (caja.current && !caja.current.contains(e.target)) setAbierto(false) }
    const tecla = (e) => { if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); setAbierto(false); boton.current?.focus() } }
    document.addEventListener('mousedown', fuera)
    document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla) }
  }, [abierto])
  return { abierto, setAbierto, caja, boton }
}

/* ── Últimas notificaciones sin leer ── */
const PanelNotificaciones = ({ notifRoute, onClose, refetchCount, rol }) => {
  const navigate = useNavigate()
  const { data, refetch } = useFetch(getMisNotificaciones)
  const preview = (data || []).filter(n => !n.leida).slice(0, 4)
  useEventosTiempoReal(['NOTIFICACION'], refetch)

  const handleLeer = async (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await marcarLeida(id)
    } catch { /* si falla, la notificación sigue como no leída */ }
    refetch()
    refetchCount()
  }

  // Lleva al aviso o chat de la notificación (o a la lista si no tiene enlace)
  const handleClickNotif = async (e, n) => {
    e.preventDefault()
    onClose()
    navigate(rutaDeEnlace(rol, n.enlace) || notifRoute)
    try {
      await marcarLeida(n.id)
    } catch { /* la navegación ya ocurrió; solo no se marca como leída */ }
    refetchCount()
  }

  return (
    <div className="barra__panel barra__panel--notif" role="region" aria-label={t('Notificaciones sin leer')}>
      <div className="barra__panel-cabecera">
        <span className="barra__panel-titulo">{t('Notificaciones')}</span>
        <Link to={notifRoute} className="barra__panel-enlace" onClick={onClose}>{t('Ver todas')}</Link>
      </div>

      {preview.length === 0 ? (
        <div className="barra__notif-vacio">
          <Bell size={22} aria-hidden="true" />
          <span>{t('No tienes notificaciones nuevas')}</span>
        </div>
      ) : (
        <ul className="barra__notif-lista">
          {preview.map(n => {
            const { Icon, tono } = TIPO[n.tipo] || TIPO.INFO
            return (
              <li key={n.id} className="barra__notif">
                <Link to={notifRoute} className="barra__notif-cuerpo" onClick={(e) => handleClickNotif(e, n)}>
                  <span className={`barra__notif-icono barra__notif-icono--${tono}`}><Icon size={14} aria-hidden="true" /></span>
                  <span className="barra__notif-textos">
                    <span className="barra__notif-titulo">{n.titulo}</span>
                    <span className="barra__notif-msg">{n.mensaje}</span>
                  </span>
                </Link>
                <button type="button" className="barra__notif-leer" onClick={(e) => handleLeer(e, n.id)}
                  aria-label={t('Marcar como leída: {{titulo}}', { titulo: n.titulo })} title={t('Marcar como leída')}>
                  <X size={14} aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

const Navbar = ({ onMenuClick }) => {
  const { user }         = useAuthContext()
  const { handleLogout } = useAuth()
  const notif = useDesplegable()
  const cuenta = useDesplegable()

  // El contador lo mantiene al día el WebSocket (TiempoRealContext)
  const { contadores, refrescarContadores: refetchCount } = useTiempoReal()
  const count = contadores.notificaciones

  const rutas       = RUTAS_POR_ROL[user?.rol] || {}
  const perfilRoute = rutas.perfil         || '#'
  const notifRoute  = rutas.notificaciones || '#'
  const configRoute = rutas.configuracion  || '#'
  const rolTexto    = ETIQUETA_ROL[user?.rol]

  return (
    <header className="barra">
      <button type="button" className="barra__icono barra__menu" onClick={onMenuClick} aria-label={t('Abrir menú')}>
        <Menu size={22} aria-hidden="true" />
      </button>

      <Link to={rutaInicio(user?.rol)} className="barra__marca" aria-label={t('EduTrack, ir al inicio')}>
        <img src={logo} alt="" className="barra__marca-logo" width="512" height="468" />
        <span className="barra__marca-nombre">EduTrack</span>
      </Link>
      {user?.institucionNombre && <span className="barra__institucion">{user.institucionNombre}</span>}

      <div className="barra__acciones">
        <div className="barra__desplegable" ref={notif.caja}>
          <button ref={notif.boton} type="button" className={`barra__icono${notif.abierto ? ' es-abierto' : ''}`}
            onClick={() => notif.setAbierto(o => !o)} aria-expanded={notif.abierto}
            aria-label={count > 0 ? t('Notificaciones: {{n}} sin leer', { n: count }) : t('Notificaciones')}>
            <Bell size={20} aria-hidden="true" />
            <Contador valor={count} max={9} className="barra__contador" />
          </button>
          {notif.abierto && (
            <PanelNotificaciones notifRoute={notifRoute} onClose={() => notif.setAbierto(false)}
              refetchCount={refetchCount} rol={user?.rol} />
          )}
        </div>

        <div className="barra__desplegable" ref={cuenta.caja}>
          <button ref={cuenta.boton} type="button" className={`barra__cuenta${cuenta.abierto ? ' es-abierto' : ''}`}
            onClick={() => cuenta.setAbierto(o => !o)} aria-expanded={cuenta.abierto}
            aria-label={t('Cuenta de {{nombre}}', { nombre: user?.nombre || '' })}>
            <Avatar nombre={user?.nombre} foto={user?.fotoPerfil} tamano="sm" />
            <span className="barra__cuenta-textos">
              <span className="barra__cuenta-nombre">{user?.nombre}</span>
              <BandaRol rol={user?.rol}>{rolTexto}</BandaRol>
            </span>
            <ChevronDown size={16} className="barra__cuenta-flecha" aria-hidden="true" />
          </button>

          {cuenta.abierto && (
            <div className="barra__panel barra__panel--cuenta">
              <div className="barra__credencial">
                <Avatar nombre={user?.nombre} foto={user?.fotoPerfil} tamano="lg" />
                <div className="barra__credencial-datos">
                  <BandaRol rol={user?.rol}>{rolTexto}</BandaRol>
                  <span className="barra__credencial-nombre">{user?.nombre}</span>
                  <span className="barra__credencial-email">{user?.email}</span>
                  {user?.institucionNombre && <span className="barra__credencial-inst">{user.institucionNombre}</span>}
                </div>
              </div>
              <Link to={perfilRoute} className="barra__opcion" onClick={() => cuenta.setAbierto(false)}>
                <User size={16} aria-hidden="true" /> {t('Mi perfil')}
              </Link>
              <Link to={configRoute} className="barra__opcion" onClick={() => cuenta.setAbierto(false)}>
                <Settings size={16} aria-hidden="true" /> {t('Configuración')}
              </Link>
              <button type="button" className="barra__opcion barra__opcion--salir" onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" /> {t('Cerrar sesión')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
