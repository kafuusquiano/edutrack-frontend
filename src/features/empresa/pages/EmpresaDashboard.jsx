import { useState, useEffect, useRef, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, Star, ClipboardList, ChevronLeft, ChevronRight,
  Award, Briefcase, CheckCircle2,
} from 'lucide-react'
import MainLayout from '../../../components/layout/MainLayout'
import PerfilEmpresa from '../components/PerfilEmpresa'
import ConvenioCard from '../components/ConvenioCard'
import { getConvenios } from '../../../api/convenioApi'
import { getMisSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import '../../../assets/styles/dashboard.css'
import './EmpresaDashboard.css'

/* ─────────────────────────────────────────────────────────────
   BANNERS — agrega tus imágenes PNG en src/assets/images/
   y actualiza los campos src, nombre, carrera y logro.
   ───────────────────────────────────────────────────────────── */
const BANNERS = [
  {
    id: 1,
    src: new URL('../../../assets/images/banners/empresa-banner1.png', import.meta.url).href,
    nombre:  'Ana García López',
    carrera: 'Ingeniería de Sistemas',
    logro:   'Mejor practicante del mes · Mayo 2026',
    empresa: 'TechCorp Perú',
    gradient: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #4f46e5 100%)',
  },
  {
    id: 2,
    src: new URL('../../../assets/images/banners/empresa-banner2.png', import.meta.url).href,
    nombre:  'Carlos Mendoza Ríos',
    carrera: 'Ingeniería de Software',
    logro:   '100% de horas completadas · Junio 2026',
    empresa: 'Innova Solutions SAC',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #059669 60%, #10b981 100%)',
  },
  {
    id: 3,
    src: new URL('../../../assets/images/banners/empresa-banner3.png', import.meta.url).href,
    nombre:  'Lucía Paredes Torres',
    carrera: 'Ingeniería Industrial',
    logro:   'Evaluación sobresaliente · Julio 2026',
    empresa: 'Global Industries SAC',
    gradient: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 60%, #a78bfa 100%)',
  },
  {
    id: 4,
    src: new URL('../../../assets/images/banners/empresa-banner4.png', import.meta.url).href,
    nombre:  'María Flores Quispe',
    carrera: 'Ingeniería de Sistemas',
    logro:   'Proyecto entregado antes de plazo · Agosto 2026',
    empresa: 'Digital Labs Perú',
    gradient: 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 60%, #38bdf8 100%)',
  },
  {
    id: 5,
    src: new URL('../../../assets/images/banners/empresa-banner5.png', import.meta.url).href,
    nombre:  'Diego Vargas Huanca',
    carrera: 'Ingeniería Industrial',
    logro:   'Mejor evaluación del ciclo · Agosto 2026',
    empresa: 'Manufactura Andina SAC',
    gradient: 'linear-gradient(135deg, #134e4a 0%, #0d9488 60%, #2dd4bf 100%)',
  },
  {
    id: 6,
    src: new URL('../../../assets/images/banners/empresa-banner6.png', import.meta.url).href,
    nombre:  'Valeria Chávez Ramos',
    carrera: 'Ingeniería de Software',
    logro:   'Innovación tecnológica destacada · Sept 2026',
    empresa: 'StartUp Lima Tech',
    gradient: 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 60%, #f87171 100%)',
  },
]

/* ── Carrusel ── */
const Carousel = () => {
  const [idx, setIdx]       = useState(0)
  const [fading, setFading] = useState(false)
  const timer               = useRef(null)

  const go = (next) => {
    setFading(true)
    setTimeout(() => {
      setIdx((next + BANNERS.length) % BANNERS.length)
      setFading(false)
    }, 220)
  }

  useEffect(() => {
    timer.current = setInterval(() => go(idx + 1), 5000)
    return () => clearInterval(timer.current)
  }, [idx])

  const b = BANNERS[idx]

  return (
    <div className="edc-carousel">
      {/* Fondo degradado (siempre visible como fallback) */}
      <div
        className="edc-carousel__bg"
        style={{ background: b.gradient }}
      />

      {/* Imagen PNG — se oculta sola si el archivo no existe aún */}
      <img
        key={b.id}
        src={b.src}
        alt={b.nombre}
        className={`edc-carousel__img${fading ? ' edc-carousel__img--fade' : ''}`}
        onError={e => { e.currentTarget.style.display = 'none' }}
      />

      {/* Capa de oscurecimiento */}
      <div className="edc-carousel__scrim" />

      {/* Contenido */}
      <div className={`edc-carousel__body${fading ? ' edc-carousel__body--fade' : ''}`}>
        <span className="edc-carousel__badge">
          <Award size={13} strokeWidth={2.5} />
          Estudiante Destacado
        </span>
        <h3 className="edc-carousel__name">{b.nombre}</h3>
        <p className="edc-carousel__carrera">{b.carrera}</p>
        <p className="edc-carousel__logro">{b.logro}</p>
      </div>

      {/* Flechas */}
      <button
        className="edc-carousel__arrow edc-carousel__arrow--l"
        onClick={() => go(idx - 1)}
        aria-label="Anterior"
      >
        <ChevronLeft size={18} strokeWidth={2.5} />
      </button>
      <button
        className="edc-carousel__arrow edc-carousel__arrow--r"
        onClick={() => go(idx + 1)}
        aria-label="Siguiente"
      >
        <ChevronRight size={18} strokeWidth={2.5} />
      </button>

      {/* Indicadores */}
      <div className="edc-carousel__dots">
        {BANNERS.map((_, i) => (
          <button
            key={i}
            className={`edc-carousel__dot${i === idx ? ' edc-carousel__dot--on' : ''}`}
            onClick={() => go(i)}
            aria-label={`Ir a slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  )
}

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