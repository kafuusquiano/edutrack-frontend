// Inicio de la empresa: lo que le toca hacer (iniciar prácticas aprobadas, asignar supervisor), cifras de sus
// practicantes y sus convenios con la institución. Arriba, un carrusel con fotos reales y mensajes armados con sus
// practicantes (el anterior mostraba estudiantes de ejemplo).
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { getConvenios } from '../../convenios'
import { getMisSolicitudes } from '../../solicitudes'
import useFetch from '../../../shared/hooks/useFetch'
import { diasRestantes, formatDate } from '../../../shared/utils/formatDate'
import { Avatar, EncabezadoPagina, Estado, EstadoError, Filtros, FranjasPartes, Panel, Tabla } from '../../../shared/ui'
import CarruselInicio from '../components/CarruselInicio'
import { diapositivasEmpresa } from '../components/diapositivas'
import './EmpresaDashboard.css'
import { localeActual, t } from '../../../shared/i18n'

const fechaDeHoy = () => {
  const f = new Date().toLocaleDateString(localeActual(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return f.charAt(0).toUpperCase() + f.slice(1)
}

/* ── Filtros de convenios ── */
const FILTROS_CONV = [
  { valor: 'ALL',     etiqueta: 'Todos'    },
  { valor: 'VIGENTE', etiqueta: 'Vigentes' },
  { valor: 'VENCIDO', etiqueta: 'Vencidos' },
  { valor: 'PROXIMO', etiqueta: 'Próximos' },
]

/** Cuánto le queda a un convenio, con el tono que avisa a tiempo (30 y 60 días, como antes) */
const vigencia = (c) => {
  const dias = diasRestantes(c.fechaFin)
  if (dias <= 0) return { tono: 'peligro', texto: 'Vencido' }
  return { tono: dias <= 30 ? 'peligro' : dias <= 60 ? 'pendiente' : 'ok', texto: t('Vence en {{count}} días', { count: dias }) }
}

/** Lo que espera a la empresa: finalizar las que completaron horas, iniciar las aprobadas y dar supervisor */
const colaEmpresa = (solicitudes) => [
  ...solicitudes.filter(s => s.horasCompletas).map(s => ({
    id: `fin-${s.id}`, s, que: 'Finalizar práctica', detalle: 'Completó sus horas aprobadas: al finalizar se emite su constancia',
  })),
  ...solicitudes.filter(s => s.estado === 'APROBADA').map(s => ({
    id: `ini-${s.id}`, s, que: 'Iniciar la práctica', detalle: t('Aprobada por la institución · empieza el {{fecha}}', { fecha: formatDate(s.fechaInicio) }),
  })),
  ...solicitudes.filter(s => s.estado === 'EN_CURSO' && !s.supervisor).map(s => ({
    id: `sup-${s.id}`, s, que: 'Asignar supervisor', detalle: 'Nadie valida todavía sus horas ni su bitácora',
  })),
]

const EmpresaDashboard = () => {
  const { data: convenios, loading: cargandoC, error: errorC, refetch: recargarC } = useFetch(getConvenios, [], { silencioso: true })
  const { data: solicitudes, loading: cargandoS, error: errorS, refetch: recargarS } = useFetch(getMisSolicitudes, [], { silencioso: true })
  const [filtro, setFiltro] = useState('ALL')
  const [busqueda, setBusqueda] = useState('')

  const lista = solicitudes || []
  const cuenta = (estado) => lista.filter(s => s.estado === estado).length
  const cifras = [
    { clave: 'curso', texto: 'En curso', valor: cuenta('EN_CURSO') },
    { clave: 'iniciar', texto: 'Por iniciar', valor: cuenta('APROBADA'), aviso: true },
    { clave: 'revision', texto: 'En revisión de la institución', valor: cuenta('PENDIENTE') },
    { clave: 'fin', texto: 'Finalizadas', valor: cuenta('FINALIZADA') },
  ]
  const cola = useMemo(() => colaEmpresa(solicitudes || []), [solicitudes])

  const conveniosFiltrados = useMemo(() => {
    if (!convenios) return []
    const q = busqueda.trim().toLowerCase()
    return convenios.filter(c => (filtro === 'ALL' || c.estado === filtro)
      && (!q || Object.values(c).filter(v => typeof v === 'string').some(v => v.toLowerCase().includes(q))))
  }, [convenios, filtro, busqueda])

  const cargandoCifras = cargandoS && !solicitudes

  return (
    <MainLayout title="Inicio">
      <div className="edb">
        <EncabezadoPagina titulo="Te toca" descripcion={t('{{fecha}}. Tus practicantes y los convenios con la institución.', { fecha: fechaDeHoy() })} />

        {solicitudes && <CarruselInicio etiqueta="Mensajes para tu empresa" diapositivas={diapositivasEmpresa(solicitudes)} />}

        <dl className="edb-cifras" aria-label={t('Resumen de practicantes')}>
          {cifras.map(c => (
            <div key={c.clave} className={c.aviso && c.valor ? 'es-pendiente' : undefined}>
              <dt>{t(c.texto)}</dt>
              <dd>{cargandoCifras || (errorS && !solicitudes) ? '—' : c.valor}</dd>
            </div>
          ))}
        </dl>

        <Panel relleno={false} titulo="Pendientes de la empresa"
          descripcion={cargandoCifras ? undefined : cola.length ? t('{{count}} pendientes', { count: cola.length }) : undefined}
          acciones={<Link to="/empresa/practicantes" className="ds-enlace">{t('Ver practicantes')} <ArrowRight size={16} aria-hidden="true" /></Link>}>
          <Tabla etiqueta="Pendientes de la empresa" filas={cola} cargando={cargandoCifras}
            error={solicitudes ? null : errorS} onReintentar={recargarS}
            vacio={{ titulo: 'Todo al día', texto: 'No hay prácticas por finalizar o iniciar ni practicantes sin supervisor.' }}
            columnas={[
              {
                clave: 'que', etiqueta: 'Qué falta', principal: true,
                render: i => <span className="edb-que"><span className="edb-que__tipo">{t(i.que)}</span><span className="edb-que__detalle">{t(i.detalle)}</span></span>,
              },
              {
                clave: 'estudiante', etiqueta: 'Practicante',
                render: i => <span className="edb-persona"><Avatar nombre={i.s.estudiante?.nombre} tamano="sm" decorativo />{i.s.estudiante?.nombre || '—'}</span>,
              },
              { clave: 'actua', etiqueta: 'Te toca', render: () => <FranjasPartes actua="empresa" /> },
              {
                clave: 'ir', etiqueta: 'Dónde', alinear: 'fin',
                render: i => <Link to={`/empresa/practicantes?solicitud=${i.s.id}`} className="ds-enlace">{t('Abrir en practicantes')} <ArrowRight size={16} aria-hidden="true" /></Link>,
              },
            ]} />
        </Panel>

        <Panel relleno={false} titulo="Mis convenios"
          descripcion={cargandoC && !convenios ? undefined : t('{{count}} convenios', { count: conveniosFiltrados.length })}>
          {errorC && !convenios ? <EstadoError onReintentar={recargarC}>{errorC}</EstadoError> : (
            <>
              <div className="edb-filtros">
                <Filtros etiqueta="Filtrar convenios" valor={filtro} onCambiar={setFiltro}
                  opciones={FILTROS_CONV.map(f => ({
                    ...f, conteo: !convenios ? undefined : f.valor === 'ALL' ? convenios.length : convenios.filter(c => c.estado === f.valor).length,
                  }))}
                  busqueda={busqueda} onBuscar={setBusqueda} placeholderBusqueda="Buscar convenio" />
              </div>
              <Tabla etiqueta="Mis convenios" filas={conveniosFiltrados} cargando={cargandoC && !convenios}
                vacio={{ titulo: 'Sin convenios para este filtro', texto: busqueda || filtro !== 'ALL' ? 'Prueba con otro filtro o borra la búsqueda.' : 'La institución registra los convenios con tu empresa.' }}
                columnas={[
                  { clave: 'descripcion', etiqueta: 'Convenio', principal: true, render: c => c.descripcion || '—' },
                  { clave: 'fechaInicio', etiqueta: 'Inicio', render: c => <span className="edb-tabular">{formatDate(c.fechaInicio)}</span> },
                  { clave: 'fechaFin', etiqueta: 'Fin', render: c => <span className="edb-tabular">{formatDate(c.fechaFin)}</span> },
                  { clave: 'vigencia', etiqueta: 'Vigencia', render: c => { const v = vigencia(c); return <Estado tono={v.tono}>{v.texto}</Estado> } },
                ]} />
            </>
          )}
        </Panel>
      </div>
    </MainLayout>
  )
}

export default EmpresaDashboard
