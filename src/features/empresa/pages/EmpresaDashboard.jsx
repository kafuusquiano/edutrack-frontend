import MainLayout from '../../../components/layout/MainLayout'
import PerfilEmpresa from '../components/PerfilEmpresa'
import ConvenioCard from '../components/ConvenioCard'
import { getConvenios } from '../../../api/convenioApi'
import { getSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { Link } from 'react-router-dom'
import { Users, Star } from 'lucide-react'
import '../../../assets/styles/dashboard.css'

const EmpresaDashboard = () => {
  const { data: convenios,   loading: loadC } = useFetch(getConvenios)
  const { data: solicitudes, loading: loadS } = useFetch(getSolicitudes)

  const pendientes = solicitudes?.filter(s => s.estado === 'PENDIENTE').length || 0
  const enCurso    = solicitudes?.filter(s => s.estado === 'EN_CURSO').length  || 0

  return (
    <MainLayout title="Panel Empresa">
      <div className="page">

        <PerfilEmpresa />

        {/* KPIs */}
        <div className="kpi-grid kpi-grid--3">
          {[
            { label:'Convenios activos',      value: convenios?.length || 0, icon:'🤝', mod:'blue'   },
            { label:'Solicitudes pendientes', value: pendientes,             icon:'📋', mod:'yellow' },
            { label:'Practicantes activos',   value: enCurso,               icon:'👥', mod:'green'  },
          ].map(k => (
            <div key={k.label} className={`kpi-card kpi-card--${k.mod}`}>
              <p className="kpi-card__icon">{k.icon}</p>
              <p className="kpi-card__value">{k.value}</p>
              <p className="kpi-card__label">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Convenios */}
        <div className="panel">
          <div className="panel__header">
            <h3 className="panel__title">Mis Convenios</h3>
          </div>
          {loadC ? (
            <p className="loading-text">Cargando...</p>
          ) : !convenios?.length ? (
            <p className="loading-text" style={{ textAlign:'center', padding:'1.5rem 0' }}>
              Sin convenios activos
            </p>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:'.75rem' }}>
              {convenios.map(c => <ConvenioCard key={c.id} convenio={c} />)}
            </div>
          )}
        </div>

        {/* Accesos rápidos */}
        <div className="quick-grid">
          <Link to="/empresa/practicantes" className="quick-link quick-link--purple">
            <Users size={20} className="quick-link__icon" />
            <span>Ver Practicantes</span>
          </Link>
          <Link to="/empresa/evaluaciones" className="quick-link quick-link--yellow">
            <Star size={20} className="quick-link__icon" />
            <span>Evaluar Practicantes</span>
          </Link>
        </div>

      </div>
    </MainLayout>
  )
}

export default EmpresaDashboard