import MainLayout from '../../../components/layout/MainLayout'
import HorasProgress from '../components/HorasProgress'
import { getMisSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { formatDate } from '../../../utils/formatDate'
import { Link } from 'react-router-dom'
import { ClipboardList, FolderOpen, Clock, Star } from 'lucide-react'
import '../../../assets/styles/dashboard.css'

const BADGE_MOD = {
  PENDIENTE:'yellow', APROBADA:'blue', EN_CURSO:'green', RECHAZADA:'red', FINALIZADA:'gray',
}

const QUICK_LINKS = [
  { to:'/estudiante/solicitudes',  Icon: ClipboardList, label:'Nueva Solicitud',  mod:'blue'   },
  { to:'/estudiante/documentos',   Icon: FolderOpen,    label:'Mis Documentos',   mod:'green'  },
  { to:'/estudiante/horas',        Icon: Clock,         label:'Registrar Horas',  mod:'purple' },
  { to:'/estudiante/evaluaciones', Icon: Star,          label:'Mis Evaluaciones', mod:'yellow' },
]

const EstudianteDashboard = () => {
  const { data: rawData, loading } = useFetch(getMisSolicitudes)
  const solicitudes = Array.isArray(rawData) ? rawData : []
  const activa = solicitudes.find(s => s.estado === 'EN_CURSO' || s.estado === 'APROBADA')

  return (
    <MainLayout title="Mi Panel">
      <div className="page">

        {/* Hero */}
        <div className="hero">
          <h2 className="hero__title">Bienvenido a EduTrack</h2>
          <p className="hero__sub">Gestiona tus prácticas preprofesionales desde aquí.</p>
        </div>

        {/* Progreso de horas */}
        {activa && <HorasProgress solicitudId={activa.id} horasRequeridas={480} />}

        {/* Mis solicitudes */}
        <div className="panel">
          <div className="panel__header">
            <h3 className="panel__title">Mis Solicitudes</h3>
            <Link to="/estudiante/solicitudes" className="panel__link">Ver todas →</Link>
          </div>

          {loading ? (
            <p className="loading-text">Cargando...</p>
          ) : solicitudes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state__text">Aún no tienes solicitudes de práctica.</p>
              <Link to="/estudiante/solicitudes"
                style={{
                  background:'var(--color-primary)', color:'#fff',
                  padding:'.5rem 1rem', borderRadius:'var(--radius-sm)',
                  fontSize:'.875rem', fontWeight:500,
                }}>
                + Nueva solicitud
              </Link>
            </div>
          ) : (
            <div className="sol-list">
              {solicitudes.slice(0,4).map(s => (
                <div key={s.id} className="sol-item">
                  <div>
                    <p className="sol-item__name">{s.empresa?.nombre || 'Empresa'}</p>
                    <p className="sol-item__date">{formatDate(s.fechaInicio)} — {formatDate(s.fechaFin)}</p>
                  </div>
                  <span className={`badge badge--${BADGE_MOD[s.estado]}`}>{s.estado}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Accesos rápidos */}
        <div className="quick-grid">
          {QUICK_LINKS.map(({ to, Icon, label, mod }) => (
            <Link key={to} to={to} className={`quick-link quick-link--${mod}`}>
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          ))}
        </div>

      </div>
    </MainLayout>
  )
}

export default EstudianteDashboard