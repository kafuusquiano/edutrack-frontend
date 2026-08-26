// src/features/notificaciones/pages/NotificacionesPage.jsx
import { useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import Button from '../../../components/common/Button/Button'
import {
  getMisNotificaciones,
  marcarLeida,
  marcarTodasLeidas,
} from '../../../api/notificacionApi'
import useFetch from '../../../hooks/useFetch'
import { formatDateTime } from '../../../utils/formatDate'
import './NotificacionesPage.css'

const TIPO_BADGE = {
  INFO:   'notif-badge notif-badge--info',
  ALERTA: 'notif-badge notif-badge--alerta',
  EXITO:  'notif-badge notif-badge--exito',
}

const NotificacionesPage = () => {
  const { data: notificaciones, loading, refetch } = useFetch(getMisNotificaciones)
  const [loadingAll, setLoadingAll] = useState(false)

  const handleLeer = async (id) => {
    await marcarLeida(id)
    refetch()
  }

  const handleLeerTodas = async () => {
    setLoadingAll(true)
    await marcarTodasLeidas()
    refetch()
    setLoadingAll(false)
  }

  const noLeidas = notificaciones?.filter(n => !n.leida).length || 0

  return (
    <MainLayout title="Notificaciones">
      <div className="notificaciones-page">

        <div className="notificaciones-header">
          <div>
            <h2 className="notificaciones-header__title">Notificaciones</h2>
            <p className="notificaciones-header__sub">
              {noLeidas > 0 ? `${noLeidas} sin leer` : 'Todo al día ✅'}
            </p>
          </div>
          {noLeidas > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleLeerTodas}
              disabled={loadingAll}
            >
              {loadingAll ? 'Marcando...' : 'Marcar todas como leídas'}
            </Button>
          )}
        </div>

        {loading ? (
          <p className="notificaciones-loading">Cargando...</p>
        ) : notificaciones?.length === 0 ? (
          <div className="notificaciones-empty">
            <span className="notificaciones-empty__icon">🔔</span>
            <p className="notificaciones-empty__text">No tienes notificaciones aún.</p>
          </div>
        ) : (
          <div className="notificaciones-lista">
            {notificaciones?.map(n => (
              <div
                key={n.id}
                className={`notif-card ${!n.leida ? 'notif-card--no-leida' : ''}`}
              >
                <div className="notif-card__inner">
                  <div className="notif-card__body">
                    <div className="notif-card__meta">
                      <p className={`notif-card__titulo ${!n.leida ? 'notif-card__titulo--no-leida' : ''}`}>
                        {n.titulo}
                      </p>
                      {!n.leida && <span className="notif-card__punto" />}
                      <span className={TIPO_BADGE[n.tipo] || TIPO_BADGE.INFO}>
                        {n.tipo || 'INFO'}
                      </span>
                    </div>
                    <p className="notif-card__mensaje">{n.mensaje}</p>
                    <p className="notif-card__fecha">{formatDateTime(n.creadoEn)}</p>
                  </div>
                  {!n.leida && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleLeer(n.id)}
                    >
                      Marcar leída
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </MainLayout>
  )
}

export default NotificacionesPage
