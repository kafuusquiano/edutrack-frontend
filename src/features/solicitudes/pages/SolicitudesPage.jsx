import { useState, useMemo } from 'react'
import MainLayout from '../../../shared/layout/MainLayout'
import Table from '../../../shared/components/Table/Table'
import Modal from '../../../shared/components/Modal/Modal'
import FormularioSolicitud from '../components/FormularioSolicitud'
import EstadoSolicitud from '../components/EstadoSolicitud'
import { BotonVerCv } from '../../curriculum'
import { getMisSolicitudes, updateEstadoSolicitud } from '../api/solicitudApi'
import { getConvenios } from '../../convenios'
import useFetch from '../../../shared/hooks/useFetch'
import { formatDate } from '../../../shared/utils/formatDate'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useNotification } from '../../../shared/context/NotificationContext'
import { ROLES } from '../../../config/constants'
import { ESTADOS_SOLICITUD_EN_ORDEN, ETIQUETA_ESTADO_SOLICITUD } from '../../../config/etiquetas'
import { IconBuscar, IconCalendario, IconDescripcion, IconEmpresa, IconEmpty, IconEstudiante, IconFinalizar, IconIniciar, IconLimpiar, IconNueva, IconVer } from '../components/iconos'
import './SolicitudesPage.css'

/* ── Config de badges ── */
const BADGE_CFG = {
  PENDIENTE:  { cls: 'badge--pendiente', label: 'Pendiente'  },
  APROBADA:   { cls: 'badge--aprobada',  label: 'Aprobada'   },
  EN_CURSO:   { cls: 'badge--en-curso',  label: 'En curso'   },
  RECHAZADA:  { cls: 'badge--rechazada', label: 'Rechazada'  },
  FINALIZADA: { cls: 'badge--finalizada',label: 'Finalizada' },
  CANCELADA:  { cls: 'badge--rechazada', label: 'Cancelada'  },
}

/* ── Pills del filtro de estado ── */
const FILTRO_ESTADOS = [
  { key: 'TODOS', label: 'Todos' },
  ...ESTADOS_SOLICITUD_EN_ORDEN.map(key => ({ key, label: ETIQUETA_ESTADO_SOLICITUD[key] })),
]

const SolicitudesPage = () => {
  const { user } = useAuthContext()
  const { success, error } = useNotification()

  const [modalNueva, setModalNueva] = useState(false)
  const [detalle,    setDetalle]    = useState(null)

  /* ── Estado del filtro ── */
  const [filtroEstado, setFiltroEstado] = useState('TODOS')
  const [busqueda,     setBusqueda]     = useState('')

  // El backend devuelve según el rol: estudiante = las suyas, empresa = las de su empresa, coordinador = todas
  const { data: solicitudes, loading, refetch } = useFetch(getMisSolicitudes)
  const { data: convenios }                      = useFetch(getConvenios)

  /* ── Solicitudes filtradas (client-side) ── */
  const solicitudesFiltradas = useMemo(() => {
    if (!solicitudes) return []
    return solicitudes.filter(s => {
      const matchEstado  = filtroEstado === 'TODOS' || s.estado === filtroEstado
      const matchBusqueda = busqueda.trim() === ''
        || s.empresa?.nombre?.toLowerCase().includes(busqueda.trim().toLowerCase())
      return matchEstado && matchBusqueda
    })
  }, [solicitudes, filtroEstado, busqueda])

  /* ── Conteo por estado para las pills ── */
  const conteoEstados = useMemo(() => {
    if (!solicitudes) return {}
    return solicitudes.reduce((acc, s) => {
      acc[s.estado] = (acc[s.estado] || 0) + 1
      return acc
    }, {})
  }, [solicitudes])

  const hayFiltrosActivos = filtroEstado !== 'TODOS' || busqueda.trim() !== ''

  const limpiarFiltros = () => {
    setFiltroEstado('TODOS')
    setBusqueda('')
  }

  // Coordinador y administrador de institución aprueban, rechazan y cancelan
  const esCoordinacion = user?.rol === ROLES.COORDINADOR || user?.rol === ROLES.ADMIN_INSTITUCION

  // Acciones irreversibles: pedir confirmación antes de cambiar el estado
  const confirmarYCambiar = (id, estado, mensaje) => {
    if (window.confirm(mensaje)) cambiarEstado(id, estado)
  }

  const cambiarEstado = async (id, estado) => {
    // Rechazar o cancelar exige un motivo: se le comunica al estudiante
    let motivo
    if (estado === 'RECHAZADA' || estado === 'CANCELADA') {
      // TODO: REDISEÑO — modal propio para pedir el motivo (hoy window.prompt del navegador)
      motivo = window.prompt('Indica el motivo (se le comunicará al estudiante):')
      if (!motivo || !motivo.trim()) return
    }
    try {
      await updateEstadoSolicitud(id, { estado, motivo: motivo?.trim() })
      success(`Solicitud ${estado.toLowerCase()} correctamente`)
      setDetalle(null)
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'Error al actualizar la solicitud')
    }
  }

  const columnas = [
    {
      key: 'empresa',
      label: 'Empresa',
      render: r => (
        <div className="sp-cell-empresa">
          <span className="sp-empresa-icon"><IconEmpresa /></span>
          <span className="sp-empresa-name">{r.empresa?.nombre || '—'}</span>
        </div>
      ),
    },
    {
      key: 'fechaInicio',
      label: 'Inicio',
      render: r => (
        <span className="sp-cell-date">
          <IconCalendario />
          {formatDate(r.fechaInicio)}
        </span>
      ),
    },
    {
      key: 'fechaFin',
      label: 'Fin',
      render: r => (
        <span className="sp-cell-date">
          <IconCalendario />
          {formatDate(r.fechaFin)}
        </span>
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: r => {
        const cfg = BADGE_CFG[r.estado] || { cls: '', label: r.estado }
        return <span className={`badge ${cfg.cls}`}>{cfg.label}</span>
      },
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: r => (
        <button className="sp-btn-ver" onClick={() => setDetalle(r)}>
          <IconVer />
          Ver detalle
        </button>
      ),
    },
  ]

  return (
    <MainLayout title="Solicitudes de Práctica">
      <div className="solicitudes-page">

        {/* ── Encabezado ── */}
        <div className="solicitudes-header">
          <div className="solicitudes-header__text">
            <h2 className="solicitudes-header__title">Solicitudes</h2>
            <p className="solicitudes-header__subtitle">Gestiona tus solicitudes de prácticas</p>
          </div>
          {user?.rol === ROLES.ESTUDIANTE && (
            <button className="sp-btn-nueva" onClick={() => setModalNueva(true)}>
              <IconNueva />
              Nueva solicitud
            </button>
          )}
        </div>

        {/* ── Barra de filtros ── */}
        <div className="sp-filtros">

          {/* Pills de estado */}
          <div className="sp-filtros__pills">
            {FILTRO_ESTADOS.map(({ key, label }) => {
              const count = key === 'TODOS'
                ? solicitudes?.length ?? 0
                : conteoEstados[key] ?? 0
              return (
                <button
                  key={key}
                  className={`sp-pill ${filtroEstado === key ? 'sp-pill--active' : ''} sp-pill--${key.toLowerCase().replace('_', '-')}`}
                  onClick={() => setFiltroEstado(key)}
                >
                  {label}
                  {!loading && (
                    <span className="sp-pill__count">{count}</span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Buscador por empresa */}
          <div className="sp-filtros__search">
            <span className="sp-search__icon"><IconBuscar /></span>
            <input
              type="text"
              className="sp-search__input"
              placeholder="Buscar por empresa…"
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
            {busqueda && (
              <button className="sp-search__clear" onClick={() => setBusqueda('')} aria-label="Limpiar búsqueda">
                <IconLimpiar />
              </button>
            )}
          </div>

        </div>

        {/* ── Contador de resultados + limpiar filtros ── */}
        {!loading && hayFiltrosActivos && (
          <div className="sp-filtros__meta">
            <span className="sp-filtros__meta-count">
              {solicitudesFiltradas.length} resultado{solicitudesFiltradas.length !== 1 ? 's' : ''}
            </span>
            <button className="sp-filtros__meta-clear" onClick={limpiarFiltros}>
              <IconLimpiar />
              Limpiar filtros
            </button>
          </div>
        )}

        {/* ── Tabla / Empty state ── */}
        {!loading && !solicitudesFiltradas.length ? (
          <div className="sp-empty">
            <span className="sp-empty__icon"><IconEmpty /></span>
            <p className="sp-empty__title">
              {hayFiltrosActivos ? 'Sin resultados' : 'Sin solicitudes aún'}
            </p>
            <p className="sp-empty__hint">
              {hayFiltrosActivos
                ? 'Prueba cambiando los filtros o limpiándolos.'
                : user?.rol === ROLES.ESTUDIANTE
                  ? 'Crea tu primera solicitud con el botón de arriba.'
                  : 'Aquí aparecerán las solicitudes de los estudiantes.'}
            </p>
          </div>
        ) : (
          <div className="sp-table-wrap">
            <Table
              columns={columnas}
              data={solicitudesFiltradas}
              loading={loading}
              emptyMessage="No hay solicitudes registradas"
            />
          </div>
        )}

        {/* ── Modal: nueva solicitud ── */}
        <Modal
          isOpen={modalNueva}
          onClose={() => setModalNueva(false)}
          title="Nueva solicitud de práctica"
        >
          <FormularioSolicitud
            convenios={convenios || []}
            onSuccess={() => { setModalNueva(false); refetch() }}
          />
        </Modal>

        {/* ── Modal: detalle ── */}
        <Modal
          isOpen={!!detalle}
          onClose={() => setDetalle(null)}
          title="Detalle de solicitud"
          size="lg"
        >
          {detalle && (
            <div className="solicitud-detalle">

              <EstadoSolicitud estadoActual={detalle.estado} />

              <div className="solicitud-detalle__grid">
                <div className="solicitud-detalle__card">
                  <p className="solicitud-detalle__card-label">
                    <IconEmpresa /> Empresa
                  </p>
                  <p className="solicitud-detalle__card-value">{detalle.empresa?.nombre || '—'}</p>
                </div>

                <div className="solicitud-detalle__card">
                  <p className="solicitud-detalle__card-label">
                    <IconCalendario /> Período
                  </p>
                  <p className="solicitud-detalle__card-value">
                    {formatDate(detalle.fechaInicio)} — {formatDate(detalle.fechaFin)}
                  </p>
                </div>

                {detalle.estudiante && (
                  <div className="solicitud-detalle__card">
                    <p className="solicitud-detalle__card-label">
                      <IconEstudiante /> Estudiante
                    </p>
                    <p className="solicitud-detalle__card-value">{detalle.estudiante.nombre}</p>
                    {user?.rol !== ROLES.ESTUDIANTE && detalle.estudiante.tieneCv && (
                      <div style={{ marginTop: '.5rem' }}>
                        <BotonVerCv estudianteId={detalle.estudiante.id} />
                      </div>
                    )}
                  </div>
                )}

                <div className={`solicitud-detalle__card ${detalle.estudiante ? 'solicitud-detalle__card--full' : ''}`}>
                  <p className="solicitud-detalle__card-label">
                    <IconDescripcion /> Descripción
                  </p>
                  <p className="solicitud-detalle__card-value">
                    {detalle.descripcion || 'Sin descripción registrada.'}
                  </p>
                </div>

                {detalle.motivoEstado && (detalle.estado === 'RECHAZADA' || detalle.estado === 'CANCELADA') && (
                  <div className="solicitud-detalle__card solicitud-detalle__card--full">
                    <p className="solicitud-detalle__card-label">
                      Motivo {detalle.estado === 'RECHAZADA' ? 'del rechazo' : 'de la cancelación'}
                    </p>
                    <p className="solicitud-detalle__card-value">{detalle.motivoEstado}</p>
                  </div>
                )}
              </div>

              {/* Acciones coordinador */}
              {esCoordinacion && detalle.estado === 'PENDIENTE' && (
                <div className="solicitud-detalle__actions">
                  <button
                    className="sp-action-btn sp-action-btn--approve"
                    onClick={() => cambiarEstado(detalle.id, 'APROBADA')}
                  >
                     Aprobar solicitud
                  </button>
                  <button
                    className="sp-action-btn sp-action-btn--reject"
                    onClick={() => cambiarEstado(detalle.id, 'RECHAZADA')}
                  >
                     Rechazar solicitud
                  </button>
                </div>
              )}

              {esCoordinacion && (detalle.estado === 'APROBADA' || detalle.estado === 'EN_CURSO') && (
                <div className="solicitud-detalle__actions">
                  <button
                    className="sp-action-btn sp-action-btn--reject"
                    onClick={() => confirmarYCambiar(detalle.id, 'CANCELADA',
                      '¿Cancelar esta práctica? Quedará cerrada sin completar las horas y no se puede deshacer.')}
                  >
                     Cancelar práctica
                  </button>
                </div>
              )}

              {/* Acciones empresa */}
              {user?.rol === ROLES.EMPRESA && detalle.estado === 'APROBADA' && (
                <div className="solicitud-detalle__actions">
                  <button
                    className="sp-action-btn sp-action-btn--start"
                    onClick={() => cambiarEstado(detalle.id, 'EN_CURSO')}
                  >
                    <IconIniciar /> Iniciar práctica
                  </button>
                  <button
                    className="sp-action-btn sp-action-btn--reject"
                    onClick={() => confirmarYCambiar(detalle.id, 'RECHAZADA',
                      '¿Rechazar a este practicante? La solicitud quedará cerrada y no se puede deshacer.')}
                  >
                     Rechazar
                  </button>
                </div>
              )}

              {user?.rol === ROLES.EMPRESA && detalle.estado === 'EN_CURSO' && (
                <div className="solicitud-detalle__actions">
                  <button
                    className="sp-action-btn sp-action-btn--finish"
                    onClick={() => cambiarEstado(detalle.id, 'FINALIZADA')}
                  >
                    <IconFinalizar /> Finalizar práctica
                  </button>
                </div>
              )}

            </div>
          )}
        </Modal>

      </div>
    </MainLayout>
  )
}

export default SolicitudesPage