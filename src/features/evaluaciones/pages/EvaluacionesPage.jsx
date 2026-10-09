// src/features/evaluaciones/pages/EvaluacionesPage.jsx
import { useState } from 'react'
import MainLayout from '../../../shared/layout/MainLayout'
import Modal from '../../../shared/components/Modal/Modal'
import FormularioEvaluacion from '../components/FormularioEvaluacion'
import { getMisSolicitudes } from '../../solicitudes'
import useFetch from '../../../shared/hooks/useFetch'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { formatDate } from '../../../shared/utils/formatDate'
import { ROLES } from '../../../config/constants'
import './EvaluacionesPage.css'

const IconClipboard = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="2"/>
    <line x1="9" y1="12" x2="15" y2="12"/>
    <line x1="9" y1="16" x2="13" y2="16"/>
  </svg>
)
const IconEmpresa = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/>
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
  </svg>
)
const IconCalendario = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)
const IconCheck = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)
const IconPending = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9"/>
    <path d="M12 7v5l3 3"/>
  </svg>
)
const IconEvaluar = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
)
const IconSpinner = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className="ev-spinner">
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
)

const StarDisplay = ({ value = 0, total = 5 }) => (
  <div className="ev-card__stars">
    {Array.from({ length: total }, (_, i) => (
      <svg key={i} width="12" height="12" viewBox="0 0 24 24"
        fill={i < value ? '#facc15' : 'none'}
        stroke={i < value ? '#f59e0b' : '#cbd5e1'}
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ))}
  </div>
)

/* ── Filtros disponibles ── */
const FILTROS = [
  { key: 'todas',      label: 'Todas' },
  { key: 'pendiente',  label: 'Pendientes' },
  { key: 'evaluada',   label: 'Evaluadas' },
]

const EvaluacionesPage = () => {
  const { user } = useAuthContext()
  const [modalEval, setModalEval] = useState(null)
  const [filtro, setFiltro] = useState('todas')
  const { data: solicitudes, loading, refetch } = useFetch(getMisSolicitudes)

  const finalizadas = solicitudes?.filter(s => s.estado === 'FINALIZADA') || []
  const pendientes  = finalizadas.filter(s => !s.evaluada)
  const evaluadas   = finalizadas.filter(s =>  s.evaluada)

  // Aplicar filtro seleccionado
  const solicitudesFiltradas = (() => {
    if (filtro === 'pendiente') return pendientes
    if (filtro === 'evaluada')  return evaluadas
    return finalizadas
  })()

  // El supervisor evalúa al practicante en nombre de la empresa
  const isEmpresa = user?.rol === ROLES.EMPRESA || user?.rol === ROLES.SUPERVISOR_EMPRESA

  return (
    <MainLayout title="Evaluaciones">
      <div className="evaluaciones-page">

        {/* ── Encabezado ── */}
        <div className="ev-header">
          <div className="ev-header__text">
            <h2 className="ev-header__title">Evaluaciones</h2>
            <p className="ev-header__subtitle">
              {isEmpresa
                ? 'Evalúa el desempeño de tus practicantes'
                : 'Evalúa tu experiencia en las empresas'}
            </p>
          </div>

          {!loading && finalizadas.length > 0 && (
            <div className="ev-header__stats">
              <div className="ev-stat">
                <span className="ev-stat__num ev-stat__num--pending">{pendientes.length}</span>
                <span className="ev-stat__label">Pendientes</span>
              </div>
              <div className="ev-stat-divider" />
              <div className="ev-stat">
                <span className="ev-stat__num ev-stat__num--done">{evaluadas.length}</span>
                <span className="ev-stat__label">Completadas</span>
              </div>
            </div>
          )}
        </div>

        {/* ── Cargando ── */}
        {loading && (
          <div className="ev-loading">
            <IconSpinner />
            <span>Cargando evaluaciones...</span>
          </div>
        )}

        {/* ── Filtros — solo si hay prácticas finalizadas ── */}
        {!loading && finalizadas.length > 0 && (
          <div className="ev-filtros">
            {FILTROS.map(f => (
              <button
                key={f.key}
                className={`ev-filtro-btn${filtro === f.key ? ' ev-filtro-btn--active' : ''}`}
                onClick={() => setFiltro(f.key)}
              >
                {f.label}
                {f.key === 'pendiente' && pendientes.length > 0 && (
                  <span className="ev-filtro-count ev-filtro-count--pending">
                    {pendientes.length}
                  </span>
                )}
                {f.key === 'evaluada' && evaluadas.length > 0 && (
                  <span className="ev-filtro-count ev-filtro-count--done">
                    {evaluadas.length}
                  </span>
                )}
                {f.key === 'todas' && (
                  <span className="ev-filtro-count">
                    {finalizadas.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* ── Estado vacío ── */}
        {!loading && finalizadas.length === 0 && (
          <div className="ev-empty">
            <span className="ev-empty__icon"><IconClipboard /></span>
            <p className="ev-empty__title">Sin prácticas para evaluar</p>
            <p className="ev-empty__hint">
              Las prácticas finalizadas aparecerán aquí para ser evaluadas.
            </p>
          </div>
        )}

        {/* ── Sin resultados para el filtro ── */}
        {!loading && finalizadas.length > 0 && solicitudesFiltradas.length === 0 && (
          <div className="ev-empty">
            <span className="ev-empty__icon"><IconClipboard /></span>
            <p className="ev-empty__title">
              {filtro === 'pendiente' ? 'No hay evaluaciones pendientes' : 'No hay evaluaciones completadas'}
            </p>
          </div>
        )}

        {/* ── Lista filtrada ── */}
        {!loading && solicitudesFiltradas.length > 0 && (
          <div className="ev-lista">
            {solicitudesFiltradas.map(s => {
              const isPendiente = !s.evaluada
              return (
                <div
                  key={s.id}
                  className={`ev-card ${isPendiente ? 'ev-card--pending' : 'ev-card--done'}`}
                >
                  <div className={`ev-card__icon-wrap${isPendiente ? '' : ' ev-card__icon-wrap--done'}`}>
                    <IconEmpresa />
                  </div>
                  <div className="ev-card__info">
                    <p className="ev-card__nombre">{s.empresa?.nombre || '—'}</p>
                    <p className="ev-card__period">
                      <IconCalendario />
                      {formatDate(s.fechaInicio)} — {formatDate(s.fechaFin)}
                    </p>
                    {!isPendiente && s.puntajePromedio != null && (
                      <StarDisplay value={Math.round(s.puntajePromedio)} />
                    )}
                  </div>
                  <div className="ev-card__right">
                    {isPendiente ? (
                      <>
                        <span className="ev-badge ev-badge--pending">
                          <IconPending /> Pendiente
                        </span>
                        <button
                          className="ev-btn-evaluar"
                          onClick={() => setModalEval(s)}
                        >
                          <IconEvaluar />
                          Evaluar
                        </button>
                      </>
                    ) : (
                      <span className="ev-badge ev-badge--done">
                        <IconCheck /> Evaluada
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* ── Modal formulario ── */}
        <Modal
          isOpen={!!modalEval}
          onClose={() => setModalEval(null)}
          title="Formulario de evaluación"
        >
          {modalEval && (
            <FormularioEvaluacion
              solicitudId={modalEval.id}
              empresaNombre={modalEval.empresa?.nombre}
              tipo={isEmpresa ? 'EMPRESA_A_ESTUDIANTE' : 'ESTUDIANTE_A_EMPRESA'}
              onSuccess={() => { setModalEval(null); refetch() }}
            />
          )}
        </Modal>

      </div>
    </MainLayout>
  )
}

export default EvaluacionesPage