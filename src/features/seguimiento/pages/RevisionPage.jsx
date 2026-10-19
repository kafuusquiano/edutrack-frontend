// src/features/seguimiento/pages/RevisionPage.jsx
// Bandeja de quien valida: horas, informes semanales y (coordinación) planes que esperan respuesta
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import useFetch from '../../../shared/hooks/useFetch'
import { getHorasPendientes } from '../../horas'
import { getInformesPorRevisar, getPlanesPorRevisar, revisarInforme } from '../api/seguimientoApi'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useNotification } from '../../../shared/context/NotificationContext'
import { ROLES } from '../../../config/constants'
import { RUTAS_POR_ROL } from '../../../config/rutasPorRol'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'
import { Avatar, Boton, Campo, EncabezadoPagina, EstadoError, EstadoVacio, FranjasPartes, Panel, Pestanas } from '../../../shared/ui'
import ListaHorasRevision from '../components/ListaHorasRevision'
import '../components/seguimiento.css'
import { t } from '../../../shared/i18n'

const AlDia = ({ texto }) => <Panel><EstadoVacio titulo="Todo al día">{texto}</EstadoVacio></Panel>
const Cargando = () => <div className="seg-cargando seg-cargando--alto" aria-label={t('Cargando')} />

const HorasPendientes = ({ fuente: { data, loading, error, refetch } }) => {
  // Agrupadas por práctica: se aprueban de a un estudiante
  const grupos = useMemo(() => {
    const mapa = new Map()
    ;(data || []).forEach(r => {
      if (!mapa.has(r.solicitudId)) mapa.set(r.solicitudId, { estudiante: r.estudianteNombre, registros: [] })
      mapa.get(r.solicitudId).registros.push(r)
    })
    return [...mapa.entries()]
  }, [data])
  if (error) return <Panel><EstadoError onReintentar={refetch}>{error}</EstadoError></Panel>
  if (loading) return <Cargando />
  if (!grupos.length) return <AlDia texto="No hay horas esperando tu aprobación." />
  return grupos.map(([solicitudId, g]) => (
    <Panel key={solicitudId} className="seg-grupo"
      titulo={<span className="seg-grupo__titulo"><Avatar nombre={g.estudiante} tamano="sm" />{g.estudiante}</span>}
      descripcion={t('{{horas}} h pendientes de validar', { horas: g.registros.reduce((s, r) => s + r.horas, 0) })}
      acciones={<FranjasPartes actua="empresa" />}>
      <ListaHorasRevision registros={g.registros} puedeRevisar onCambio={refetch} />
    </Panel>
  ))
}

const InformesPendientes = ({ rutaSeguimiento, fuente: { data, loading, error: errorCarga, refetch } }) => {
  const { success, error } = useNotification()
  const [comentarios, setComentarios] = useState({})
  const [revisando, setRevisando] = useState(null)
  if (errorCarga) return <Panel><EstadoError onReintentar={refetch}>{errorCarga}</EstadoError></Panel>
  if (loading) return <Cargando />
  if (!data?.length) return <AlDia texto="No hay informes semanales sin revisar." />
  const revisar = async (i) => {
    setRevisando(i.id)
    try {
      await revisarInforme(i.id, comentarios[i.id] || null)
      success('Informe revisado')
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo revisar')
    } finally {
      setRevisando(null)
    }
  }
  return data.map(i => (
    <Panel key={i.id} className="seg-grupo"
      titulo={<span className="seg-grupo__titulo"><Avatar nombre={i.estudianteNombre} tamano="sm" />{i.estudianteNombre}</span>}
      descripcion={t('Semana del {{fecha}}', { fecha: formatDate(i.semanaInicio) })}
      acciones={<Link className="ds-enlace" to={`${rutaSeguimiento}?solicitud=${i.solicitudId}&pestana=bitacora`}>{t('Ver práctica')} <ArrowRight size={16} aria-hidden="true" /></Link>}>
      <dl className="seg-datos">
        <div><dt>{t('Actividades')}</dt><dd>{i.actividades}</dd></div>
        {i.aprendizajes && <div><dt>{t('Aprendizajes')}</dt><dd>{i.aprendizajes}</dd></div>}
        {i.dificultades && <div><dt>{t('Dificultades')}</dt><dd>{i.dificultades}</dd></div>}
      </dl>
      <div className="seg-revision seg-revision--compacta">
        <Campo className="seg-revision__campo" maxLength={1000} value={comentarios[i.id] || ''} aria-label="Comentario para el estudiante"
          onChange={e => setComentarios(c => ({ ...c, [i.id]: e.target.value }))} placeholder="Comentario para el estudiante (opcional)" />
        <Boton icono={Check} cargando={revisando === i.id} onClick={() => revisar(i)}>Marcar revisado</Boton>
      </div>
    </Panel>
  ))
}

const PlanesPendientes = ({ rutaSeguimiento, fuente: { data, loading, error, refetch } }) => {
  if (error) return <Panel><EstadoError onReintentar={refetch}>{error}</EstadoError></Panel>
  if (loading) return <Cargando />
  if (!data?.length) return <AlDia texto="No hay planes de prácticas esperando aprobación." />
  return data.map(p => (
    <Panel key={p.id} className="seg-grupo"
      titulo={<span className="seg-grupo__titulo"><Avatar nombre={p.estudianteNombre} tamano="sm" />{p.estudianteNombre} · {p.empresaNombre}</span>}
      descripcion={[p.actualizadoPor && t('Enviado por {{quien}}', { quien: p.actualizadoPor }), p.actualizadoEn && formatDateTime(p.actualizadoEn)].filter(Boolean).join(' · ') || 'Enviado para revisión'}
      acciones={<>
        <FranjasPartes actua="institucion" />
        <Link className="ui-boton ui-boton--primario ui-boton--sm" to={`${rutaSeguimiento}?solicitud=${p.solicitudId}&pestana=plan`}><span>{t('Revisar plan')}</span></Link>
      </>} />
  ))
}

const RevisionPage = () => {
  const { user } = useAuthContext()
  const esCoordinacion = user?.rol === ROLES.COORDINADOR || user?.rol === ROLES.ADMIN_INSTITUCION
  const rutaSeguimiento = RUTAS_POR_ROL[user?.rol]?.seguimiento
  const horas = useFetch(getHorasPendientes)
  const informes = useFetch(getInformesPorRevisar)
  // Solo coordinación revisa planes: el resto no los pide
  const planes = useFetch(() => (esCoordinacion ? getPlanesPorRevisar() : Promise.resolve({ data: [] })), [esCoordinacion])
  const conteo = (f) => (f.loading ? undefined : (f.data || []).length)
  const pestanas = [
    ...(esCoordinacion ? [{ valor: 'planes', etiqueta: 'Planes de prácticas', conteo: conteo(planes) }] : []),
    { valor: 'horas', etiqueta: 'Horas', conteo: conteo(horas) },
    { valor: 'informes', etiqueta: 'Informes semanales', conteo: conteo(informes) },
  ]
  // ?pestana=… (enlaces del Inicio); si no, coordinación abre en los planes y la empresa en las horas
  const [params, setParams] = useSearchParams()
  const pedida = params.get('pestana')
  const pestana = pestanas.some(p => p.valor === pedida) ? pedida : (esCoordinacion ? 'planes' : 'horas')
  const setPestana = (valor) => setParams({ pestana: valor }, { replace: true })

  return (
    <MainLayout title="Por revisar">
      <div className="sg">
        <EncabezadoPagina titulo="Por revisar"
          descripcion={esCoordinacion
            ? 'Planes de prácticas por aprobar y, como respaldo, horas e informes que la empresa no revisó.'
            : 'Valida las horas y los informes de tus practicantes: solo las horas aprobadas cuentan para finalizar.'} />
        <Pestanas etiqueta="Qué revisar" valor={pestana} onCambiar={setPestana} opciones={pestanas} />
        <div className="seg-bandeja" role="tabpanel">
          {pestana === 'horas' && <HorasPendientes fuente={horas} />}
          {pestana === 'informes' && <InformesPendientes rutaSeguimiento={rutaSeguimiento} fuente={informes} />}
          {pestana === 'planes' && <PlanesPendientes rutaSeguimiento={rutaSeguimiento} fuente={planes} />}
        </div>
      </div>
    </MainLayout>
  )
}

export default RevisionPage
