// Página principal de empresa
import MainLayout from '../../../components/layout/MainLayout'
import PerfilEmpresa from '../components/PerfilEmpresa'
import ConvenioCard from '../components/ConvenioCard'
import { getConvenios } from '../../../api/convenioApi'
import { getSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { Link } from 'react-router-dom'

const EmpresaDashboard = () => {
  const { data: convenios,  loading: loadC } = useFetch(getConvenios)
  const { data: solicitudes,loading: loadS } = useFetch(getSolicitudes)

  const pendientes = solicitudes?.filter(s => s.estado === 'PENDIENTE').length || 0
  const enCurso    = solicitudes?.filter(s => s.estado === 'EN_CURSO').length  || 0

  return (
    <MainLayout title="Panel Empresa">
      <div className="space-y-6">

        <PerfilEmpresa />

        {/* KPIs */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Convenios activos', value: convenios?.length  || 0, icon: '🤝', color: 'bg-blue-50   border-blue-200'   },
            { label: 'Solicitudes pendientes', value: pendientes,          icon: '📋', color: 'bg-yellow-50 border-yellow-200' },
            { label: 'Practicantes activos',   value: enCurso,             icon: '👥', color: 'bg-green-50  border-green-200'  },
          ].map(k => (
            <div key={k.label} className={`rounded-xl border p-4 ${k.color}`}>
              <p className="text-2xl mb-1">{k.icon}</p>
              <p className="text-2xl font-bold text-slate-800">{k.value}</p>
              <p className="text-xs text-slate-500">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Convenios */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-700">Mis Convenios</h3>
          </div>
          {loadC ? <p className="text-slate-400 text-sm">Cargando...</p> :
            convenios?.length === 0 ? <p className="text-slate-400 text-sm text-center py-6">Sin convenios activos</p> :
            <div className="space-y-3">
              {convenios?.map(c => <ConvenioCard key={c.id} convenio={c} />)}
            </div>
          }
        </div>

        {/* Accesos rápidos */}
        <div className="grid grid-cols-2 gap-4">
          <Link to="/empresa/practicantes" className="flex items-center gap-3 p-4 rounded-xl border bg-purple-50 border-purple-200 hover:shadow-sm transition">
            <span className="text-2xl">👥</span>
            <span className="text-sm font-medium text-slate-700">Ver Practicantes</span>
          </Link>
          <Link to="/empresa/evaluaciones" className="flex items-center gap-3 p-4 rounded-xl border bg-yellow-50 border-yellow-200 hover:shadow-sm transition">
            <span className="text-2xl">⭐</span>
            <span className="text-sm font-medium text-slate-700">Evaluar Practicantes</span>
          </Link>
        </div>
      </div>
    </MainLayout>
  )
}

export default EmpresaDashboard