// src/features/notificaciones/pages/NotificacionesPage.jsx
import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import MainLayout from '../../../shared/layout/MainLayout'
import {
  getMisNotificaciones,
  marcarLeida,
  marcarTodasLeidas,
} from '../api/notificacionApi'
import useFetch from '../../../shared/hooks/useFetch'
import { formatDateTime } from '../../../shared/utils/formatDate'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useEventosTiempoReal, useTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { rutaDeEnlace } from '../../../config/rutasPorRol'
import './NotificacionesPage.css'

/* ── Íconos SVG ── */
const IconInfo = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)
const IconAlerta = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)
const IconExito = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
)
const IconBell = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
)
const IconCheck = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)
const IconCheckAll = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="17 6 7 17 2 12"/>
    <polyline points="22 6 13 15"/>
  </svg>
)

/* ── Config por tipo ── */
const TIPO_CONFIG = {
  INFO:   { Icon: IconInfo,   cls: 'info',   label: 'Info' },
  ALERTA: { Icon: IconAlerta, cls: 'alerta', label: 'Alerta' },
  EXITO:  { Icon: IconExito,  cls: 'exito',  label: 'Éxito' },
}

/* ── Skeleton ── */
const NotifSkeleton = () => (
  <div className="np-skeleton-list">
    {[...Array(4)].map((_, i) => (
      <div key={i} className="np-skeleton-item" style={{ animationDelay: `${i * 0.08}s` }} />
    ))}
  </div>
)

/* ── Tarjeta individual ── */
const NotifCard = ({ n, onLeer, ruta }) => {
  const cfg = TIPO_CONFIG[n.tipo] || TIPO_CONFIG.INFO
  return (
    <div className={`np-card ${!n.leida ? 'np-card--nueva' : ''}`}>
      <span className={`np-card__icon-wrap np-card__icon-wrap--${cfg.cls}`}>
        <cfg.Icon />
      </span>
      <div className="np-card__body">
        <div className="np-card__top">
          <span className={`np-card__titulo ${!n.leida ? 'np-card__titulo--bold' : ''}`}>
            {n.titulo}
          </span>
          <div className="np-card__right">
            {!n.leida && <span className="np-card__dot" />}
            <span className={`np-badge np-badge--${cfg.cls}`}>{cfg.label}</span>
          </div>
        </div>
        <p className="np-card__mensaje">{n.mensaje}</p>
        <div className="np-card__footer">
          <span className="np-card__fecha">{formatDateTime(n.creadoEn)}</span>
          <div className="np-card__acciones">
            {ruta && (
              <Link className="np-btn-abrir" to={ruta} onClick={() => !n.leida && onLeer(n.id)}>
                Abrir
              </Link>
            )}
            {!n.leida && (
              <button className="np-btn-leer" onClick={() => onLeer(n.id)}>
                <IconCheck /> Marcar leída
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════ */
const TABS = [
  { key: 'todas',    label: 'Todas' },
  { key: 'nuevas',   label: 'No leídas' },
  { key: 'leidas',   label: 'Leídas' },
]

const NotificacionesPage = () => {
  const { data: notificaciones, loading, refetch } = useFetch(getMisNotificaciones)
  const { user } = useAuthContext()
  const { refrescarContadores } = useTiempoReal()
  useEventosTiempoReal(['NOTIFICACION'], refetch)
  const [tab, setTab]         = useState('todas')
  const [loadingAll, setLoadingAll] = useState(false)

  const handleLeer = async (id) => {
    try {
      await marcarLeida(id)
    } catch { /* si falla, sigue como no leída */ }
    refetch()
    refrescarContadores()
  }

  // finally: si la petición falla, el botón no se queda en "Marcando..." para siempre
  const handleLeerTodas = async () => {
    setLoadingAll(true)
    try {
      await marcarTodasLeidas()
    } catch { /* se recarga la lista igualmente */ } finally {
      setLoadingAll(false)
    }
    refetch()
    refrescarContadores()
  }

  const noLeidas = useMemo(
    () => notificaciones?.filter(n => !n.leida).length || 0,
    [notificaciones]
  )

  const lista = useMemo(() => {
    if (!notificaciones) return []
    if (tab === 'nuevas') return notificaciones.filter(n => !n.leida)
    if (tab === 'leidas') return notificaciones.filter(n => n.leida)
    return notificaciones
  }, [notificaciones, tab])

  return (
    <MainLayout title="Notificaciones">
      <div className="np-page">

        {/* ── Encabezado ── */}
        <div className="np-header">
          <div>
            <h2 className="np-header__title">Notificaciones</h2>
            <p className="np-header__sub">
              {noLeidas > 0
                ? `${noLeidas} notificación${noLeidas > 1 ? 'es' : ''} sin leer`
                : 'Estás al día con todo'}
            </p>
          </div>
          {noLeidas > 0 && (
            <button
              className="np-btn-all"
              onClick={handleLeerTodas}
              disabled={loadingAll}
            >
              <IconCheckAll />
              {loadingAll ? 'Marcando...' : 'Marcar todas como leídas'}
            </button>
          )}
        </div>

        {/* ── Tabs ── */}
        <div className="np-tabs">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`np-tab ${tab === t.key ? 'np-tab--active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
              {t.key === 'nuevas' && noLeidas > 0 && (
                <span className="np-tab__badge">{noLeidas}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── Contenido ── */}
        {loading ? (
          <NotifSkeleton />
        ) : lista.length === 0 ? (
          <div className="np-empty">
            <span className="np-empty__icon"><IconBell /></span>
            <p className="np-empty__title">
              {tab === 'nuevas' ? 'Sin notificaciones pendientes' : 'Sin notificaciones'}
            </p>
            <p className="np-empty__sub">
              {tab === 'nuevas'
                ? 'Has leído todo. Buen trabajo.'
                : 'Aquí aparecerán tus notificaciones cuando lleguen.'}
            </p>
          </div>
        ) : (
          <div className="np-lista">
            {lista.map(n => (
              <NotifCard key={n.id} n={n} onLeer={handleLeer} ruta={rutaDeEnlace(user?.rol, n.enlace)} />
            ))}
          </div>
        )}

      </div>
    </MainLayout>
  )
}

export default NotificacionesPage