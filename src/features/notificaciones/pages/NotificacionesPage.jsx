// src/features/notificaciones/pages/NotificacionesPage.jsx
// Todas las notificaciones de la campana: filtrar, abrir lo que señalan y marcarlas como leídas.
import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CircleAlert, ArrowRight, Bell, Check, CheckCheck, CheckCircle2, Info } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { getMisNotificaciones, marcarLeida, marcarTodasLeidas } from '../api/notificacionApi'
import useFetch from '../../../shared/hooks/useFetch'
import { formatDateTime } from '../../../shared/utils/formatDate'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useEventosTiempoReal, useTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { rutaDeEnlace } from '../../../config/rutasPorRol'
import { Boton, EncabezadoPagina, EstadoError, EstadoVacio, Panel, Pestanas } from '../../../shared/ui'
import './NotificacionesPage.css'
import { t } from '../../../shared/i18n'

const TIPO = {
  INFO:   { Icono: Info,          tono: 'info',      etiqueta: 'Información' },
  ALERTA: { Icono: CircleAlert, tono: 'pendiente', etiqueta: 'Requiere atención' },
  EXITO:  { Icono: CheckCircle2,  tono: 'ok',        etiqueta: 'Completado' },
}

const FILTROS = [
  { valor: 'todas',  etiqueta: 'Todas' },
  { valor: 'nuevas', etiqueta: 'No leídas' },
  { valor: 'leidas', etiqueta: 'Leídas' },
]

const Notificacion = ({ n, onLeer, ruta }) => {
  const { Icono, tono, etiqueta } = TIPO[n.tipo] || TIPO.INFO
  return (
    <li className={`np-item${n.leida ? '' : ' es-nueva'}`}>
      <span className={`np-item__icono np-item__icono--${tono}`} title={t(etiqueta)} aria-hidden="true"><Icono size={18} /></span>
      <div className="np-item__cuerpo">
        <h2 className="np-item__titulo">
          {!n.leida && <><span className="np-item__punto" aria-hidden="true" /><span className="ds-oculto">{t('Sin leer:')} </span></>}
          <span className="ds-oculto">{t(etiqueta)}: </span>{n.titulo}
        </h2>
        <p className="np-item__mensaje">{n.mensaje}</p>
        <p className="np-item__fecha">{formatDateTime(n.creadoEn)}</p>
      </div>
      <div className="np-item__acciones">
        {ruta && (
          <Link className="ds-enlace" to={ruta} onClick={() => !n.leida && onLeer(n.id)}>{t('Abrir')} <ArrowRight size={16} aria-hidden="true" /></Link>
        )}
        {!n.leida && <Boton tamano="sm" variante="fantasma" icono={Check} onClick={() => onLeer(n.id)}>Marcar leída</Boton>}
      </div>
    </li>
  )
}

const NotificacionesPage = () => {
  const { data: notificaciones, loading, error, refetch } = useFetch(getMisNotificaciones, [], { silencioso: true })
  const { user } = useAuthContext()
  const { refrescarContadores } = useTiempoReal()
  useEventosTiempoReal(['NOTIFICACION'], refetch)
  const [filtro, setFiltro] = useState('todas')
  const [marcandoTodas, setMarcandoTodas] = useState(false)

  const handleLeer = async (id) => {
    try {
      await marcarLeida(id)
    } catch { /* si falla, sigue como no leída */ }
    refetch()
    refrescarContadores()
  }

  // finally: si la petición falla, el botón no se queda cargando para siempre
  const handleLeerTodas = async () => {
    setMarcandoTodas(true)
    try {
      await marcarTodasLeidas()
    } catch { /* se recarga la lista igualmente */ } finally {
      setMarcandoTodas(false)
    }
    refetch()
    refrescarContadores()
  }

  const todas = notificaciones || []
  // Solo la primera carga muestra el esqueleto: marcar leída o un aviso en vivo no vacían la lista
  const primeraCarga = loading && !notificaciones
  const noLeidas = useMemo(() => todas.filter(n => !n.leida).length, [todas])
  const lista = useMemo(() => {
    if (filtro === 'nuevas') return todas.filter(n => !n.leida)
    if (filtro === 'leidas') return todas.filter(n => n.leida)
    return todas
  }, [todas, filtro])

  return (
    <MainLayout title="Notificaciones">
      <div className="np">
        <EncabezadoPagina titulo="Notificaciones"
          descripcion={primeraCarga ? 'Lo que pasó en tus prácticas.' : noLeidas > 0 ? t('{{count}} sin leer', { count: noLeidas }) : 'Estás al día.'}
          acciones={noLeidas > 0 && <Boton variante="secundario" icono={CheckCheck} cargando={marcandoTodas} onClick={handleLeerTodas}>Marcar todas como leídas</Boton>} />

        <Pestanas etiqueta="Filtrar notificaciones" valor={filtro} onCambiar={setFiltro}
          opciones={FILTROS.map(f => ({ ...f, conteo: f.valor === 'nuevas' && !primeraCarga ? noLeidas : undefined }))} />

        {error && !notificaciones ? <Panel><EstadoError onReintentar={refetch}>{error}</EstadoError></Panel>
          : primeraCarga ? <div className="np-cargando" role="status" aria-label={t('Cargando notificaciones')} />
          : lista.length === 0 ? (
            <Panel>
              <EstadoVacio icono={Bell} titulo={filtro === 'nuevas' ? 'No tienes notificaciones sin leer' : 'Sin notificaciones'}>
                {filtro === 'nuevas' ? 'Ya leíste todo.' : 'Aquí aparecerán las novedades de tus prácticas.'}
              </EstadoVacio>
            </Panel>
          ) : (
            <ul className="np-lista">
              {lista.map(n => <Notificacion key={n.id} n={n} onLeer={handleLeer} ruta={rutaDeEnlace(user?.rol, n.enlace)} />)}
            </ul>
          )}
      </div>
    </MainLayout>
  )
}

export default NotificacionesPage
