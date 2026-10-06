import { useState, useMemo } from 'react'
import {
  Search, SlidersHorizontal, X, Users,
  CheckCircle2, Flag, ChevronDown, Play, CircleCheckBig,
} from 'lucide-react'
import MainLayout from '../../../components/layout/MainLayout'
import Table from '../../../components/common/Table/Table'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import EstadoSolicitud from '../../solicitudes/components/EstadoSolicitud'
import { getMisSolicitudes, updateEstadoSolicitud, asignarSupervisor } from '../../../api/solicitudApi'
import { getSupervisores } from '../../../api/empresaApi'
import { useAuthContext } from '../../auth/AuthContext'
import BotonVerCv from '../../talento/components/BotonVerCv'
import { ROLES } from '../../../utils/constants'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import { formatDate } from '../../../utils/formatDate'
import '../../../assets/styles/dashboard.css'
import './PracticantesPage.css'

/* ── Mapeo de badge por estado ── */
const BADGE_MOD = {
  PENDIENTE:  'yellow',
  APROBADA:   'blue',
  EN_CURSO:   'green',
  RECHAZADA:  'red',
  FINALIZADA: 'gray',
  CANCELADA:  'red',
}

const ESTADO_OPTS = [
  { value: '',           label: 'Todos los estados' },
  { value: 'PENDIENTE',  label: 'Pendiente'  },
  { value: 'APROBADA',   label: 'Aprobada'   },
  { value: 'EN_CURSO',   label: 'En curso'   },
  { value: 'RECHAZADA',  label: 'Rechazada'  },
  { value: 'FINALIZADA', label: 'Finalizada' },
  { value: 'CANCELADA',  label: 'Cancelada'  },
]

/* ── Selector con ícono de flecha ── */
const FilterSelect = ({ value, onChange, options }) => (
  <div className="prac-select-wrap">
    <select className="prac-select" value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
    <ChevronDown size={13} className="prac-select__arrow" strokeWidth={2.5} />
  </div>
)

/* ── Celda de estudiante con avatar inicial ── */
const CeldaEstudiante = ({ row }) => {
  const nombre  = row.estudiante?.nombre || '?'
  const inicial = nombre.charAt(0).toUpperCase()
  return (
    <div className="ls-cell-user">
      <div className="prac-avatar">{inicial}</div>
      <div>
        <p className="ls-cell-name">{nombre}</p>
        <p className="ls-cell-secondary">{row.estudiante?.email || ''}</p>
      </div>
    </div>
  )
}

/* ── Página principal ── */
const PracticantesPage = () => {
  const { success, error } = useNotification()
  const { user } = useAuthContext()
  // La empresa (administrador) asigna supervisores y puede rechazar; el supervisor solo ve sus asignadas
  const esEmpresa = user?.rol === ROLES.EMPRESA
  const { data: supervisores } = useFetch(
    esEmpresa ? getSupervisores : () => Promise.resolve({ data: [] })
  )
  const supervisorOpts = [
    { value: '', label: 'Sin supervisor asignado' },
    ...(supervisores || []).filter(s => s.activo).map(s => ({ value: String(s.id), label: s.nombre })),
  ]

  const cambiarSupervisor = async (valor) => {
    try {
      const res = await asignarSupervisor(detalle.id, valor ? Number(valor) : null)
      setDetalle(res.data.data)
      success(valor ? 'Supervisor asignado' : 'Supervisor quitado')
      refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo asignar el supervisor')
    }
  }

  /* Estado de UI */
  const [detalle,       setDetalle]       = useState(null)
  const [searchOpen,    setSearchOpen]    = useState(false)
  const [filtersOpen,   setFiltersOpen]   = useState(false)
  const [searchText,    setSearchText]    = useState('')
  const [filterEstado,  setFilterEstado]  = useState('')
  const [filterCarrera, setFilterCarrera] = useState('')

  /* Datos */
  // Solo las solicitudes de esta empresa (el backend filtra por rol)
  const { data: solicitudes, loading, refetch } = useFetch(getMisSolicitudes)

  /* Carreras únicas para el selector */
  const carreraOpts = useMemo(() => {
    const set = new Set(
      (solicitudes || []).map(s => s.estudiante?.carrera).filter(Boolean)
    )
    return [
      { value: '', label: 'Todas las carreras' },
      ...[...set].sort().map(c => ({ value: c, label: c })),
    ]
  }, [solicitudes])

  /* Filtrado reactivo */
  const filtered = useMemo(() => {
    if (!solicitudes) return []
    const q = searchText.toLowerCase()
    return solicitudes.filter(s => {
      const nombre   = (s.estudiante?.nombre  || '').toLowerCase()
      const carrera  = s.estudiante?.carrera  || ''
      const matchQ   = !q             || nombre.includes(q)
      const matchE   = !filterEstado  || s.estado  === filterEstado
      const matchC   = !filterCarrera || carrera   === filterCarrera
      return matchQ && matchE && matchC
    })
  }, [solicitudes, searchText, filterEstado, filterCarrera])

  const hasFilters = searchText || filterEstado || filterCarrera

  const clearAll = () => {
    setSearchText(''); setFilterEstado(''); setFilterCarrera('')
    setSearchOpen(false); setFiltersOpen(false)
  }

/* Cambio de estado de solicitud */
const cambiarEstado = async (id, estado) => {
  // Rechazar o cancelar exige un motivo: se le comunica al estudiante
  let motivo
  if (estado === 'RECHAZADA' || estado === 'CANCELADA') {
    motivo = window.prompt('Indica el motivo (se le comunicará al estudiante):')
    if (!motivo || !motivo.trim()) return
  }
  try {
    await updateEstadoSolicitud(id, { estado, motivo: motivo?.trim() })
    success(`Práctica ${estado.toLowerCase()} correctamente`)
    setDetalle(null)
    refetch()
  } catch (err) {
    const mensaje = err?.response?.data?.message || 'Error al actualizar la práctica'
    error(mensaje)
  }
}

  /* Columnas de la tabla */
  const columnas = [
    {
      key: 'estudiante',
      label: 'Estudiante',
      render: r => <CeldaEstudiante row={r} />,
    },
    {
      key: 'carrera',
      label: 'Carrera',
      render: r => <span className="prac-carrera">{r.estudiante?.carrera || '—'}</span>,
    },
    {
      key: 'fechaInicio',
      label: 'Inicio',
      render: r => <span className="prac-date">{formatDate(r.fechaInicio)}</span>,
    },
    {
      key: 'fechaFin',
      label: 'Fin',
      render: r => <span className="prac-date">{formatDate(r.fechaFin)}</span>,
    },
    {
      key: 'estado',
      label: 'Estado',
      render: r => (
        <span className={`badge badge--${BADGE_MOD[r.estado]}`}>
          {r.estado.replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: r => (
        <Button size="sm" variant="outline" onClick={() => setDetalle(r)}>
          Ver detalle
        </Button>
      ),
    },
  ]

  /* KPIs */
  const total       = solicitudes?.length || 0
  const enCurso     = solicitudes?.filter(s => s.estado === 'EN_CURSO' || s.estado === 'APROBADA').length || 0
  const finalizados = solicitudes?.filter(s => s.estado === 'FINALIZADA').length || 0

  return (
    <MainLayout title="Practicantes">
      <div className="page">

        {/* ── Header ── */}
        <div className="page-header">
          <div className="page-header__info">
            <h2 className="page-header__title">Practicantes</h2>
            <p className="page-header__sub">Gestiona los practicantes de tu empresa</p>
          </div>

          {/* Barra de herramientas */}
          <div className="prac-toolbar">
            {/* Búsqueda */}
            <button
              className={`prac-tool-btn${searchOpen ? ' prac-tool-btn--on' : ''}`}
              onClick={() => { setSearchOpen(v => !v); setFiltersOpen(false) }}
              title="Buscar practicante"
              aria-label="Abrir búsqueda"
            >
              <Search size={17} strokeWidth={2.25} />
            </button>

            {/* Filtros */}
            <button
              className={`prac-tool-btn${filtersOpen ? ' prac-tool-btn--on' : ''}${hasFilters && !filtersOpen ? ' prac-tool-btn--badge' : ''}`}
              onClick={() => { setFiltersOpen(v => !v); setSearchOpen(false) }}
              title="Filtros"
              aria-label="Abrir filtros"
            >
              <SlidersHorizontal size={17} strokeWidth={2.25} />
              {hasFilters && <span className="prac-badge-dot" />}
            </button>

            {/* Limpiar filtros */}
            {hasFilters && (
              <button className="prac-clear-btn" onClick={clearAll}>
                <X size={13} strokeWidth={2.5} />
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* ── Barra de búsqueda expandible ── */}
        {searchOpen && (
          <div className="prac-search">
            <Search size={15} className="prac-search__icon" strokeWidth={2} />
            <input
              autoFocus
              type="text"
              placeholder="Buscar por nombre del estudiante…"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              className="prac-search__input"
            />
            {searchText && (
              <button
                className="prac-search__clear"
                onClick={() => setSearchText('')}
                aria-label="Borrar búsqueda"
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            )}
          </div>
        )}

        {/* ── Panel de filtros ── */}
        {filtersOpen && (
          <div className="prac-filters">
            <div className="prac-filter-group">
              <label className="prac-filter-label">Estado</label>
              <FilterSelect
                value={filterEstado}
                onChange={setFilterEstado}
                options={ESTADO_OPTS}
              />
            </div>
            <div className="prac-filter-group">
              <label className="prac-filter-label">Carrera</label>
              <FilterSelect
                value={filterCarrera}
                onChange={setFilterCarrera}
                options={carreraOpts}
              />
            </div>
          </div>
        )}

        {/* ── KPIs ── */}
        <div className="kpi-grid kpi-grid--3">
          <div className="kpi-card kpi-card--blue kpi-card--svg">
            <div className="kpi-card__icon">
              <Users size={22} strokeWidth={1.75} />
            </div>
            <p className="kpi-card__value">{total}</p>
            <p className="kpi-card__label">Total practicantes</p>
          </div>

          <div className="kpi-card kpi-card--green kpi-card--svg">
            <div className="kpi-card__icon">
              <CheckCircle2 size={22} strokeWidth={1.75} />
            </div>
            <p className="kpi-card__value">{enCurso}</p>
            <p className="kpi-card__label">En curso</p>
          </div>

          <div className="kpi-card kpi-card--gray kpi-card--svg">
            <div className="kpi-card__icon">
              <Flag size={22} strokeWidth={1.75} />
            </div>
            <p className="kpi-card__value">{finalizados}</p>
            <p className="kpi-card__label">Finalizados</p>
          </div>
        </div>

        {/* ── Tabla ── */}
        <div className="panel">
          {hasFilters && (
            <p className="prac-result-info">
              {filtered.length === 0
                ? 'Sin resultados para los filtros aplicados'
                : `${filtered.length} resultado${filtered.length !== 1 ? 's' : ''} encontrado${filtered.length !== 1 ? 's' : ''}`
              }
            </p>
          )}
          <Table
            columns={columnas}
            data={filtered}
            loading={loading}
            emptyMessage={
              hasFilters
                ? 'Sin resultados para los filtros aplicados'
                : 'No hay practicantes registrados'
            }
          />
        </div>

        {/* ── Modal: Detalle del practicante ── */}
        <Modal
          isOpen={!!detalle}
          onClose={() => setDetalle(null)}
          title="Detalle del Practicante"
          size="lg"
        >
          {detalle && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <EstadoSolicitud estadoActual={detalle.estado} />

              <div className="detail-grid">
                {[
                  { label: 'Estudiante', val: detalle.estudiante?.nombre },
                  { label: 'Carrera',   val: detalle.estudiante?.carrera || '—' },
                  { label: 'Correo',    val: detalle.estudiante?.email   || '—' },
                  {
                    label: 'Período',
                    val: `${formatDate(detalle.fechaInicio)} — ${formatDate(detalle.fechaFin)}`,
                  },
                  ...(esEmpresa ? [] : [{ label: 'Supervisor', val: detalle.supervisor?.nombre || '—' }]),
                ].map(f => (
                  <div key={f.label} className="detail-cell">
                    <p className="detail-cell__label">{f.label}</p>
                    <p className="detail-cell__val">{f.val}</p>
                  </div>
                ))}
              </div>

              {detalle.estudiante?.tieneCv && (
                <BotonVerCv estudianteId={detalle.estudiante.id} size="md" fullWidth />
              )}

              {esEmpresa && ['APROBADA', 'EN_CURSO'].includes(detalle.estado) && (
                <div className="detail-cell">
                  <p className="detail-cell__label">Supervisor asignado</p>
                  <FilterSelect
                    value={detalle.supervisor ? String(detalle.supervisor.id) : ''}
                    onChange={cambiarSupervisor}
                    options={supervisorOpts}
                  />
                </div>
              )}

              {detalle.estado === 'APROBADA' && (
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => cambiarEstado(detalle.id, 'EN_CURSO')}
                >
                  <Play size={15} style={{ marginRight: '.35rem' }} />
                  Iniciar práctica
                </Button>
              )}
              {esEmpresa && detalle.estado === 'APROBADA' && (
                <Button
                  variant="danger"
                  fullWidth
                  onClick={() => {
                    cambiarEstado(detalle.id, 'RECHAZADA')
                  }}
                >
                  Rechazar practicante
                </Button>
              )}
              {detalle.estado === 'EN_CURSO' && (
                <Button
                  variant="success"
                  fullWidth
                  onClick={() => cambiarEstado(detalle.id, 'FINALIZADA')}
                >
                  <CircleCheckBig size={15} style={{ marginRight: '.35rem' }} />
                  Marcar como finalizada
                </Button>
              )}
            </div>
          )}
        </Modal>

      </div>
    </MainLayout>
  )
}

export default PracticantesPage