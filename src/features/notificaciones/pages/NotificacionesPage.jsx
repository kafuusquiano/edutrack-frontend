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

const TIPO_COLOR = {
  INFO:   'bg-blue-50   border-blue-200   text-blue-700',
  ALERTA: 'bg-yellow-50 border-yellow-200 text-yellow-700',
  EXITO:  'bg-green-50  border-green-200  text-green-700',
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
      <div className="space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Notificaciones</h2>
            <p className="text-slate-500 text-sm">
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
          <p className="text-slate-400 text-sm">Cargando...</p>
        ) : notificaciones?.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-4xl mb-3">🔔</p>
            <p className="text-slate-400 text-sm">No tienes notificaciones aún.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notificaciones?.map(n => (
              <div
                key={n.id}
                className={`bg-white rounded-xl border p-5 transition
                  ${!n.leida ? 'border-blue-200 shadow-sm' : 'border-slate-100'}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className={`font-semibold text-sm ${!n.leida ? 'text-slate-800' : 'text-slate-500'}`}>
                        {n.titulo}
                      </p>
                      {!n.leida && (
                        <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full border
                        ${TIPO_COLOR[n.tipo] || TIPO_COLOR.INFO}`}>
                        {n.tipo || 'INFO'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{n.mensaje}</p>
                    <p className="text-xs text-slate-400 mt-2">
                      {formatDateTime(n.creadoEn)}
                    </p>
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