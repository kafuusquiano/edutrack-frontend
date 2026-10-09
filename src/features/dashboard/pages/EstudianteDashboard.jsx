import { Link } from 'react-router-dom'
import { ClipboardList, FolderOpen, Clock, Star } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { getMisSolicitudes } from '../../solicitudes'
import useFetch from '../../../shared/hooks/useFetch'
import { formatDate } from '../../../shared/utils/formatDate'
import { BannerCarousel } from '../components/estudiante/BannerCarousel'
import { BADGE_MOD, ESTADO_LABEL, PracticaActivaCard } from '../components/estudiante/PracticaActivaCard'
import '../../../shared/styles/dashboard.css'
import './EstudianteDashboard.css'

const QUICK_LINKS = [
  { to: '/estudiante/solicitudes',  Icon: ClipboardList, label: 'Nueva Solicitud',  mod: 'blue'   },
  { to: '/estudiante/documentos',   Icon: FolderOpen,    label: 'Mis Documentos',   mod: 'green'  },
  { to: '/estudiante/horas',        Icon: Clock,         label: 'Registrar Horas',  mod: 'purple' },
  { to: '/estudiante/evaluaciones', Icon: Star,          label: 'Mis Evaluaciones', mod: 'yellow' },
]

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