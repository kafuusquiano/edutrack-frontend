import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ClipboardList, FolderOpen, Clock, Star,
  ChevronLeft, ChevronRight,
  Building2, CalendarDays, CheckCircle2, Timer, TrendingUp,
} from 'lucide-react'
import MainLayout from '../../../components/layout/MainLayout'
import { getMisSolicitudes } from '../../../api/solicitudApi'
import { getTotalHoras } from '../../../api/horasApi'
import useFetch from '../../../hooks/useFetch'
import { useAuthContext } from '../../auth/AuthContext'
import { formatDate } from '../../../utils/formatDate'
import '../../../assets/styles/dashboard.css'
import './EstudianteDashboard.css'

/* ─────────────────────────────────────────────────────────────
   CONSTANTES
   ───────────────────────────────────────────────────────────── */
const BADGE_MOD = {
  PENDIENTE:  'yellow',
  APROBADA:   'blue',
  EN_CURSO:   'green',
  RECHAZADA:  'red',
  FINALIZADA: 'gray',
  CANCELADA:  'red',
}

const ESTADO_LABEL = {
  PENDIENTE:  'Pendiente',
  APROBADA:   'Aprobada',
  EN_CURSO:   'En curso',
  RECHAZADA:  'Rechazada',
  FINALIZADA: 'Finalizada',
  CANCELADA:  'Cancelada',
}

const QUICK_LINKS = [
  { to: '/estudiante/solicitudes',  Icon: ClipboardList, label: 'Nueva Solicitud',  mod: 'blue'   },
  { to: '/estudiante/documentos',   Icon: FolderOpen,    label: 'Mis Documentos',   mod: 'green'  },
  { to: '/estudiante/horas',        Icon: Clock,         label: 'Registrar Horas',  mod: 'purple' },
  { to: '/estudiante/evaluaciones', Icon: Star,          label: 'Mis Evaluaciones', mod: 'yellow' },
]

/* ─────────────────────────────────────────────────────────────
   BANNERS DEL CARRUSEL
   Agrega o quita entradas aquí. Pon tus PNGs en:
   src/assets/images/banners/
   y actualiza src, alt y opcionalmente link.
   ───────────────────────────────────────────────────────────── */
const BANNERS = [
  {
    id: 'banner-1',
    src: new URL('../../../assets/images/banners/banner1.png', import.meta.url).href,
    alt: 'Fecha límite de horas',
    titulo: 'Registra tus horas a tiempo',
    subtitulo: 'No pierdas tu avance del ciclo',
    destacado: 'Hasta el 30 de septiembre',
    link: null,
    boton: null,
    overlay: 'rgba(0, 0, 0, 0.15)',  // navy oscuro
  },
  {
    id: 'banner-2',
    src: new URL('../../../assets/images/banners/banner2.png', import.meta.url).href,
    alt: 'Documentos al día',
    titulo: '¿Tienes todos tus documentos al día?',
    subtitulo: 'Revisa antes de que cierren los plazos',
    destacado: null,
    link: '/estudiante/documentos',
    boton: 'Ir a documentos',
    overlay: 'rgba(0, 0, 0, 0.15)',// teal
  },
  {
    id: 'banner-3',
    src: new URL('../../../assets/images/banners/banner3.png', import.meta.url).href,
    alt: 'Motivacional',
    titulo: 'Tu práctica es el primer paso de tu carrera',
    subtitulo: 'EduTrack te acompaña en cada etapa',
    destacado: null,
    link: null,
    boton: null,
    overlay: 'rgba(0, 0, 0, 0.15)',  // indigo
  },
  {
    id: 'banner-4',
    src: new URL('../../../assets/images/banners/banner4.png', import.meta.url).href,
    alt: 'Evaluaciones',
    titulo: '¿Ya completaste tu autoevaluación?',
    subtitulo: 'Tu supervisor también está esperando calificarte',
    destacado: null,
    link: '/estudiante/evaluaciones',
    boton: 'Ver evaluaciones',
    overlay: 'rgba(0, 0, 0, 0.15)',  // naranja oscuro
  },
  {
    id: 'banner-5',
    src: new URL('../../../assets/images/banners/banner5.png', import.meta.url).href,
    alt: 'Convenio por vencer',
    titulo: 'Tu convenio vence pronto',
    subtitulo: 'Coordina con tu institución para renovarlo',
    destacado: 'Urgente',
    link: null,
    boton: null,
    overlay: 'rgba(0, 0, 0, 0.15)',  // rojo oscuro
  },
  {
    id: 'banner-6',
    src: new URL('../../../assets/images/banners/banner6.png', import.meta.url).href,
    alt: 'Nuevas empresas',
    titulo: 'Nuevas empresas disponibles este ciclo',
    subtitulo: 'Encuentra tu lugar ideal para practicar',
    destacado: '12+ empresas',
    link: '/estudiante/solicitudes',
    boton: 'Explorar empresas',
    overlay: 'rgba(0, 0, 0, 0.15)',
  },
  {
    id: 'banner-7',
    src: new URL('../../../assets/images/banners/banner7.png', import.meta.url).href,
    alt: 'Cierre de ciclo',
    titulo: 'El ciclo cierra pronto',
    subtitulo: 'Asegúrate de tener todo subido antes de la fecha límite',
    destacado: null,
    link: null,
    boton: 'Ver mis pendientes',
    overlay: 'rgba(0, 0, 0, 0.15)',   // midnight blue
  },
]

/* ─────────────────────────────────────────────────────────────
   CARRUSEL CON TEXTO SUPERPUESTO
   ───────────────────────────────────────────────────────────── */
const BannerCarousel = () => {
  const [idx,    setIdx]    = useState(0)
  const [fading, setFading] = useState(false)
  const timer = useRef(null)

  const go = (next) => {
    setFading(true)
    setTimeout(() => {
      setIdx((next + BANNERS.length) % BANNERS.length)
      setFading(false)
    }, 220)
  }

  const resetTimer = (next) => {
    clearInterval(timer.current)
    go(next)
    timer.current = setInterval(() => go(idx + 1), 5000)
  }

  useEffect(() => {
    timer.current = setInterval(() => go(idx + 1), 5000)
    return () => clearInterval(timer.current)
  }, [idx])

  const b = BANNERS[idx]

  return (
    <div className={`esd-banner${fading ? ' esd-banner--fading' : ''}`}>
      {/* Imagen de fondo */}
      <img src={b.src} alt={b.alt} className="esd-banner__bg" />

      {/* Overlay de color */}
      <div className="esd-banner__overlay" style={{ background: b.overlay }} />

      {/* Texto superpuesto */}
      <div className="esd-banner__content">
        {b.destacado && (
          <span className="esd-banner__destacado">{b.destacado}</span>
        )}
        <h2 className="esd-banner__titulo">{b.titulo}</h2>
        <p className="esd-banner__subtitulo">{b.subtitulo}</p>
        {b.boton && b.link && (
          <Link to={b.link} className="esd-banner__boton">{b.boton}</Link>
        )}
      </div>

      {/* Flechas */}
      <button
        className="esd-banner__arrow esd-banner__arrow--l"
        onClick={() => resetTimer(idx - 1)}
        aria-label="Banner anterior"
      >
        <ChevronLeft size={18} strokeWidth={2.5} />
      </button>
      <button
        className="esd-banner__arrow esd-banner__arrow--r"
        onClick={() => resetTimer(idx + 1)}
        aria-label="Banner siguiente"
      >
        <ChevronRight size={18} strokeWidth={2.5} />
      </button>

      {/* Dots */}
      <div className="esd-banner__dots">
        {BANNERS.map((_, i) => (
          <button
            key={i}
            className={`esd-banner__dot${i === idx ? ' esd-banner__dot--on' : ''}`}
            onClick={() => resetTimer(i)}
            aria-label={`Ir al banner ${i + 1}`}
          />
        ))}
      </div>
    </div>
  )
}


/* ─────────────────────────────────────────────────────────────
   TARJETA DE PRÁCTICA ACTIVA
   ───────────────────────────────────────────────────────────── */
const PracticaActivaCard = ({ solicitud }) => {
  const { data: horasData, loading } = useFetch(() => getTotalHoras(solicitud.id))
  const { user } = useAuthContext()
  // Horas mínimas definidas por la institución del estudiante
  const HORAS_REQ = user?.horasRequeridas ?? 480

  const total = horasData?.total ?? 0
  const pct       = Math.min(Math.round((total / HORAS_REQ) * 100), 100)
  const restantes = Math.max(HORAS_REQ - total, 0)
  const fillColor = pct >= 100 ? '#10b981' : pct >= 50 ? '#3b82f6' : '#f59e0b'

  return (
    <div className="esd-activa">
      <div className="esd-activa__head">
        <div className="esd-activa__empresa-wrap">
          <div className="esd-activa__empresa-icon">
            <Building2 size={16} strokeWidth={1.75} />
          </div>
          <div>
            <p className="esd-activa__empresa-name">
              {solicitud.empresa?.nombre || 'Empresa'}
            </p>
            <p className="esd-activa__empresa-sub">Práctica en curso</p>
          </div>
        </div>
        <span className={`badge badge--${BADGE_MOD[solicitud.estado]}`}>
          {ESTADO_LABEL[solicitud.estado]}
        </span>
      </div>

      <div className="esd-activa__periodo">
        <CalendarDays size={13} strokeWidth={2} />
        <span>{formatDate(solicitud.fechaInicio)} — {formatDate(solicitud.fechaFin)}</span>
      </div>

      <div className="esd-activa__divider" />

      {loading ? (
        <div className="cv-loading" style={{ padding: 0 }}>
          <div className="cv-skeleton" style={{ height: '2rem' }} />
        </div>
      ) : (
        <>
          <div className="esd-activa__kpis">
            <div className="esd-activa__kpi">
              <Clock size={14} strokeWidth={2} className="esd-activa__kpi-icon esd-activa__kpi-icon--blue" />
              <span className="esd-activa__kpi-val">{total}<span className="esd-activa__kpi-unit">h</span></span>
              <span className="esd-activa__kpi-label">Registradas</span>
            </div>
            <div className="esd-activa__kpi-sep" />
            <div className="esd-activa__kpi">
              <Timer size={14} strokeWidth={2} className="esd-activa__kpi-icon esd-activa__kpi-icon--orange" />
              <span className="esd-activa__kpi-val">{restantes}<span className="esd-activa__kpi-unit">h</span></span>
              <span className="esd-activa__kpi-label">Restantes</span>
            </div>
            <div className="esd-activa__kpi-sep" />
            <div className="esd-activa__kpi">
              <TrendingUp size={14} strokeWidth={2} className="esd-activa__kpi-icon esd-activa__kpi-icon--green" />
              <span className="esd-activa__kpi-val">{pct}<span className="esd-activa__kpi-unit">%</span></span>
              <span className="esd-activa__kpi-label">Completado</span>
            </div>
          </div>

          <div className="esd-activa__bar-wrap">
            <div className="esd-activa__bar">
              <div
                className="esd-activa__bar-fill"
                style={{ width: `${pct}%`, background: fillColor }}
              />
            </div>
            <span className="esd-activa__bar-label">{total} / {HORAS_REQ} hrs</span>
          </div>

          {pct >= 100 ? (
            <p className="esd-activa__caption esd-activa__caption--done">
              <CheckCircle2 size={13} strokeWidth={2.5} />
              ¡Horas completadas! Estás listo para finalizar.
            </p>
          ) : (
            <p className="esd-activa__caption">
              Faltan <strong>{restantes} horas</strong> para completar tu práctica.
            </p>
          )}
        </>
      )}

      <Link to="/estudiante/horas" className="esd-activa__link">
        Ver detalle de horas →
      </Link>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   DASHBOARD PRINCIPAL
   ───────────────────────────────────────────────────────────── */
const EstudianteDashboard = () => {
  const { data: rawData, loading: loadS } = useFetch(getMisSolicitudes)

  const solicitudes = Array.isArray(rawData) ? rawData : []
  const activa = solicitudes.find(s => s.estado === 'EN_CURSO')
    || solicitudes.find(s => s.estado === 'APROBADA')

  return (
    <MainLayout title="Mi Panel">
      <div className="page">

        {/* ── 1. Carrusel de banners PNG ── */}
        <BannerCarousel />

        {/* ── 2. Práctica activa con progreso de horas ── */}
        {activa && <PracticaActivaCard solicitud={activa} />}

        {/* ── 3. Mis Solicitudes ── */}
        <div className="panel">
          <div className="panel__header">
            <h3 className="panel__title">Mis Solicitudes</h3>
            <Link to="/estudiante/solicitudes" className="panel__link">Ver todas →</Link>
          </div>

          {loadS ? (
            <div className="cv-loading">
              <div className="cv-skeleton" />
              <div className="cv-skeleton cv-skeleton--short" />
            </div>
          ) : solicitudes.length === 0 ? (
            <div className="empty-state">
              <ClipboardList size={36} strokeWidth={1.25} style={{ color: 'var(--color-text-muted)' }} />
              <p className="empty-state__text">Aún no tienes solicitudes de práctica.</p>
              <Link
                to="/estudiante/solicitudes"
                style={{
                  background: 'var(--color-primary)', color: '#fff',
                  padding: '.5rem 1.25rem', borderRadius: 'var(--radius-sm)',
                  fontSize: '.875rem', fontWeight: 500,
                }}
              >
                Nueva solicitud
              </Link>
            </div>
          ) : (
            <div className="sol-list">
              {solicitudes.slice(0, 4).map(s => (
                <div key={s.id} className="sol-item">
                  <div>
                    <p className="sol-item__name">{s.empresa?.nombre || 'Empresa'}</p>
                    <p className="sol-item__date">
                      {formatDate(s.fechaInicio)} — {formatDate(s.fechaFin)}
                    </p>
                  </div>
                  <span className={`badge badge--${BADGE_MOD[s.estado]}`}>
                    {ESTADO_LABEL[s.estado]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── 4. Accesos rápidos ── */}
        <div className="quick-grid">
          {QUICK_LINKS.map(({ to, Icon, label, mod }) => (
            <Link key={to} to={to} className={`quick-link quick-link--${mod}`}>
              <Icon size={20} strokeWidth={1.75} />
              <span>{label}</span>
            </Link>
          ))}
        </div>

      </div>
    </MainLayout>
  )
}

export default EstudianteDashboard