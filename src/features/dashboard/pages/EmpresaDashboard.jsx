import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Users, Star, Award, Briefcase } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { ConvenioCard, getConvenios } from '../../convenios'
import { getMisSolicitudes } from '../../solicitudes'
import useFetch from '../../../shared/hooks/useFetch'
import { Carousel } from '../components/empresa/BannerCarousel'
import '../../../shared/styles/dashboard.css'
import './EmpresaDashboard.css'

/* ── KPI card con ícono SVG ── */
const KpiCard = ({ label, value, mod, icon }) => (
  <div className={`kpi-card kpi-card--${mod} kpi-card--svg`}>
    <div className="kpi-card__icon">{icon}</div>
    <p className="kpi-card__value">{value}</p>
    <p className="kpi-card__label">{label}</p>
  </div>
)

/* ── Filtros de convenios ── */
const FILTROS_CONV = [
  { key: 'ALL',     label: 'Todos'   },
  { key: 'VIGENTE', label: 'Vigentes'},
  { key: 'VENCIDO', label: 'Vencidos'},
  { key: 'PROXIMO', label: 'Próximos'},
]

/* ── Dashboard ── */
const EmpresaDashboard = () => {
  const { data: convenios,   loading: loadC } = useFetch(getConvenios)
  const { data: solicitudes, loading: loadS } = useFetch(getMisSolicitudes)

  const pendientes = solicitudes?.filter(s => s.estado === 'PENDIENTE').length || 0
  const enCurso = solicitudes?.filter(
    s => s.estado === 'EN_CURSO' || s.estado === 'APROBADA'
  ).length || 0
  
  const [filtro,   setFiltro]   = useState('ALL')
  const [busqueda, setBusqueda] = useState('')

  const conveniosFiltrados = useMemo(() => {
    if (!convenios) return []
    return convenios.filter(c => {
      const matchEstado = filtro === 'ALL' || c.estado === filtro
      const term        = busqueda.toLowerCase()
      const matchBusq   = !term || Object.values(c)
        .filter(v => typeof v === 'string')
        .some(v => v.toLowerCase().includes(term))
      return matchEstado && matchBusq
    })
  }, [convenios, filtro, busqueda])

  return (
    <MainLayout title="Panel Empresa">
      <div className="page">

        {/* ── Bloque: estudiantes destacados ── */}
        <section className="edc-section">
          <div className="edc-section__header">
            <Award size={15} strokeWidth={2.5} className="edc-section__icon" />
            <span className="edc-section__title">Estudiantes Destacados</span>
          </div>
          <Carousel />
        </section>

        {/* ── Mis Convenios ── */}
        <div className="panel">
          <div className="panel__header">
            <h3 className="panel__title">Mis Convenios</h3>
            <span className="cdb-table__count">
              {loadC ? '—' : `${conveniosFiltrados.length} convenios`}
            </span>
          </div>

          {/* Búsqueda */}
          <div className="cdb-search-wrap">
            <span className="cdb-search-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </span>
            <input
              className="cdb-search"
              placeholder="Buscar convenio…"
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
          </div>

          {/* Pills de filtro */}
          <div className="cdb-pills">
            {FILTROS_CONV.map(f => {
              const count = f.key === 'ALL'
                ? convenios?.length ?? 0
                : convenios?.filter(c => c.estado === f.key).length ?? 0
              return (
                <button
                  key={f.key}
                  className={`cdb-pill${filtro === f.key ? ' cdb-pill--active' : ''}`}
                  onClick={() => setFiltro(f.key)}
                >
                  {f.label}
                  <span className="cdb-pill__count">{count}</span>
                </button>
              )
            })}
          </div>

          {loadC ? (
            <div className="cv-loading">
              <div className="cv-skeleton" />
              <div className="cv-skeleton cv-skeleton--short" />
            </div>
          ) : conveniosFiltrados.length === 0 ? (
            <div className="empty-state">
              <Briefcase size={36} strokeWidth={1.25} style={{ color: 'var(--color-text-muted)' }} />
              <p className="empty-state__text">Sin convenios para este filtro</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
              {conveniosFiltrados.map(c => <ConvenioCard key={c.id} convenio={c} />)}
            </div>
          )}
        </div>

        {/* ── Accesos rápidos ── */}
        <div className="quick-grid">
          <Link to="/empresa/practicantes" className="quick-link quick-link--purple">
            <Users size={20} strokeWidth={1.75} className="quick-link__icon" />
            <span>Ver Practicantes</span>
          </Link>
          <Link to="/empresa/evaluaciones" className="quick-link quick-link--yellow">
            <Star size={20} strokeWidth={1.75} className="quick-link__icon" />
            <span>Evaluar Practicantes</span>
          </Link>
        </div>

      </div>
    </MainLayout>
  )
}

export default EmpresaDashboard