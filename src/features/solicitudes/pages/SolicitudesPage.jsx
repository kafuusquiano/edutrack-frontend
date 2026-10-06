import { useState, useMemo } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import Table from '../../../components/common/Table/Table'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import FormularioSolicitud from '../components/FormularioSolicitud'
import EstadoSolicitud from '../components/EstadoSolicitud'
import BotonVerCv from '../../talento/components/BotonVerCv'
import { getMisSolicitudes, updateEstadoSolicitud } from '../../../api/solicitudApi'
import { getConvenios } from '../../../api/convenioApi'
import useFetch from '../../../hooks/useFetch'
import { formatDate } from '../../../utils/formatDate'
import { useAuthContext } from '../../../features/auth/AuthContext'
import { useNotification } from '../../../context/NotificationContext'
import { ROLES } from '../../../utils/constants'
import './SolicitudesPage.css'

/* ── Íconos SVG inline ── */
const IconNueva = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)
const IconVer = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
)
const IconAprobar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)
const IconRechazar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)
const IconIniciar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
)
const IconFinalizar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
)
const IconEmpty = () => (
  <svg width="44" height="44" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="2"/>
    <line x1="9" y1="12" x2="15" y2="12"/>
    <line x1="9" y1="16" x2="13" y2="16"/>
  </svg>
)
const IconEmpresa = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/>
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
  </svg>
)
const IconCalendario = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)
const IconEstudiante = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)
const IconDescripcion = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/>
    <line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/>
    <line x1="3" y1="12" x2="3.01" y2="12"/>
    <line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
)
const IconBuscar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
)
const IconLimpiar = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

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
  { key: 'TODOS',     label: 'Todos'     },
  { key: 'PENDIENTE', label: 'Pendiente' },
  { key: 'APROBADA',  label: 'Aprobada'  },
  { key: 'EN_CURSO',  label: 'En curso'  },
  { key: 'RECHAZADA', label: 'Rechazada' },
  { key: 'FINALIZADA',label: 'Finalizada'},
  { key: 'CANCELADA', label: 'Cancelada' },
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