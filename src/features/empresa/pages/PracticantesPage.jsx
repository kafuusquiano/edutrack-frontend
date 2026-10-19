// Practicantes de la empresa (y del supervisor, solo los suyos). Filtros por estado y carrera, búsqueda por
// nombre y el detalle abierto en la propia fila: iniciar, finalizar, rechazar con motivo y asignar supervisor.
import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { Avatar, Boton, Campo, EncabezadoPagina, Estado, Filtros, FranjasPartes, Panel, Tabla } from '../../../shared/ui'
import { parteQueActuaSolicitud } from '../../solicitudes'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { ROLES } from '../../../config/constants'
import { formatDate } from '../../../shared/utils/formatDate'
import { ESTADOS_SOLICITUD_EN_ORDEN, ETIQUETA_ESTADO_SOLICITUD, TONO_ESTADO_SOLICITUD } from '../../../config/etiquetas'
import usePracticantes from '../hooks/usePracticantes'
import DetallePracticante from '../components/DetallePracticante'
import './PracticantesPage.css'
import { t } from '../../../shared/i18n'

const PracticantesPage = () => {
  const { user } = useAuthContext()
  // La empresa (administrador) asigna supervisores y puede rechazar; el supervisor solo ve sus asignadas
  const esEmpresa = user?.rol === ROLES.EMPRESA
  const p = usePracticantes({ esEmpresa })
  const abierta = p.detalle?.id
  const alternar = (fila) => p.setDetalle(abierta === fila.id ? null : fila)

  // Desde una notificación o un correo (?solicitud=ID): la práctica se abre desplegada, una sola vez
  const [params] = useSearchParams()
  const desdeEnlace = Number(params.get('solicitud')) || null
  const abiertaDesdeEnlace = useRef(null)
  useEffect(() => {
    if (!desdeEnlace || abiertaDesdeEnlace.current === desdeEnlace || !p.solicitudes.length) return
    const s = p.solicitudes.find(x => x.id === desdeEnlace)
    if (s) {
      abiertaDesdeEnlace.current = desdeEnlace
      p.setDetalle(s)
      requestAnimationFrame(() => document.querySelector('.dprac')?.scrollIntoView({ block: 'center' }))
    }
  }, [desdeEnlace, p.solicitudes])

  const enCurso = p.conteoEstados.EN_CURSO || 0
  const porIniciar = p.conteoEstados.APROBADA || 0
  const finalizadas = p.conteoEstados.FINALIZADA || 0
  const porFinalizar = p.solicitudes.filter(s => s.horasCompletas).length

  const columnas = [
    {
      clave: 'estudiante', etiqueta: 'Estudiante', principal: true,
      render: r => (
        <span className="prc-persona">
          <Avatar nombre={r.estudiante?.nombre} tamano="sm" decorativo />
          <span className="prc-persona__textos">
            <span className="prc-persona__nombre">{r.estudiante?.nombre || '—'}</span>
            {r.estudiante?.email && <span className="prc-persona__correo">{r.estudiante.email}</span>}
          </span>
        </span>
      ),
    },
    { clave: 'carrera', etiqueta: 'Carrera', render: r => r.estudiante?.carrera || '—' },
    { clave: 'fechaInicio', etiqueta: 'Inicio', render: r => <span className="prc-tabular">{formatDate(r.fechaInicio)}</span> },
    { clave: 'fechaFin', etiqueta: 'Fin', render: r => <span className="prc-tabular">{formatDate(r.fechaFin)}</span> },
    {
      clave: 'estado', etiqueta: 'Estado',
      render: r => r.horasCompletas
        ? <Estado tono="ok">Horas completas · por finalizar</Estado>
        : <Estado icono tono={TONO_ESTADO_SOLICITUD[r.estado]}>{ETIQUETA_ESTADO_SOLICITUD[r.estado] || r.estado}</Estado>,
    },
    { clave: 'actua', etiqueta: 'Te toca', render: r => <FranjasPartes actua={parteQueActuaSolicitud(r)} /> },
    {
      clave: 'acciones', etiqueta: 'Detalle', alinear: 'fin',
      render: r => (
        <Boton tamano="sm" variante="fantasma" icono={ChevronDown} className={`prc-abrir${abierta === r.id ? ' es-abierto' : ''}`}
          aria-expanded={abierta === r.id} onClick={(e) => { e.stopPropagation(); alternar(r) }}>
          {abierta === r.id ? 'Cerrar' : 'Ver detalle'}
        </Boton>
      ),
    },
  ]

  const opcionesFiltro = [
    { valor: 'TODOS', etiqueta: 'Todos', conteo: p.cargando ? undefined : p.solicitudes.length },
    ...ESTADOS_SOLICITUD_EN_ORDEN.map(e => ({ valor: e, etiqueta: ETIQUETA_ESTADO_SOLICITUD[e], conteo: p.cargando ? undefined : (p.conteoEstados[e] ?? 0) })),
  ]

  return (
    <MainLayout title="Practicantes">
      <div className="prc">
        <EncabezadoPagina titulo="Practicantes"
          descripcion={esEmpresa
            ? 'Practicantes de tu empresa. Inicia las prácticas aprobadas y asigna a cada una su supervisor.'
            : 'Practicantes que tienes a cargo.'} />

        {!p.cargando && !p.errorCarga && p.solicitudes.length > 0 && (
          <dl className="prc-cifras" aria-label={t('Resumen')}>
            <div><dt>{t('En curso')}</dt><dd>{enCurso}</dd></div>
            <div className={porIniciar ? 'es-pendiente' : undefined}><dt>{t('Por iniciar')}</dt><dd>{porIniciar}</dd></div>
            <div className={porFinalizar ? 'es-ok' : undefined}><dt>{t('Por finalizar')}</dt><dd>{porFinalizar}</dd></div>
            <div><dt>{t('Finalizadas')}</dt><dd>{finalizadas}</dd></div>
          </dl>
        )}

        <Panel relleno={false}>
          <div className="prc-filtros">
            <Filtros etiqueta="Filtrar por estado" valor={p.filtroEstado} onCambiar={p.setFiltroEstado} opciones={opcionesFiltro}
              busqueda={p.busqueda} onBuscar={p.setBusqueda} placeholderBusqueda="Buscar por nombre del estudiante" />
            <div className="prc-filtros__fila">
              {p.carreras.length > 1 && (
                <Campo como="select" etiqueta="Carrera" className="prc-carrera" value={p.filtroCarrera} onChange={e => p.setFiltroCarrera(e.target.value)}>
                  <option value="">{t('Todas las carreras')}</option>
                  {p.carreras.map(c => <option key={c} value={c}>{c}</option>)}
                </Campo>
              )}
              {p.hayFiltros && !p.cargando && (
                <p className="prc-resultado">
                  {t('{{count}} resultados', { count: p.filtradas.length })}
                  <Boton tamano="sm" variante="fantasma" onClick={p.limpiarFiltros}>Limpiar filtros</Boton>
                </p>
              )}
            </div>
          </div>
          <Tabla etiqueta="Practicantes" columnas={columnas} filas={p.filtradas}
            cargando={p.cargando} error={p.errorCarga} onReintentar={p.recargar}
            onFila={alternar} expandida={abierta}
            renderExpansion={(f) => (
              <DetallePracticante practica={abierta === f.id ? p.detalle : f} esEmpresa={esEmpresa}
                supervisores={p.supervisoresActivos} cambiarEstado={p.cambiarEstado} cambiando={p.cambiando}
                cambiarSupervisor={p.cambiarSupervisor} />
            )}
            vacio={p.hayFiltros
              ? { titulo: 'Ningún practicante coincide', texto: 'Prueba con otro estado o carrera, o borra la búsqueda.' }
              : { titulo: 'Aún no hay practicantes', texto: esEmpresa
                ? 'Aparecerán cuando la coordinación apruebe una solicitud de práctica en tu empresa.'
                : 'Aparecerán cuando la empresa te asigne un practicante.' }} />
        </Panel>
      </div>
    </MainLayout>
  )
}

export default PracticantesPage
