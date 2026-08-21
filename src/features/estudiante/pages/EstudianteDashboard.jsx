// Página principal del estudiante
import MainLayout from '../../../components/layout/MainLayout'
import HorasProgress from '../components/HorasProgress'
import { getMisSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { formatDate } from '../../../utils/formatDate'
import { Link } from 'react-router-dom'

const BADGE = {
  PENDIENTE:  'bg-yellow-100 text-yellow-700',
  APROBADA:   'bg-blue-100 text-blue-700',
  EN_CURSO:   'bg-green-100 text-green-700',
  RECHAZADA:  'bg-red-100 text-red-700',
  FINALIZADA: 'bg-slate-100 text-slate-600',
}

const EstudianteDashboard = () => {
  const { data: solicitudes, loading } = useFetch(getMisSolicitudes)

  const activa = solicitudes?.find(s =>
    s.estado === 'EN_CURSO' || s.estado === 'APROBADA'
  )

  return (
    <MainLayout title="Mi Panel">
      <div className="space-y-6">

        {/* Bienvenida */}
        <div className="bg-blue-700 text-white rounded-2xl p-6">
          <h2 className="text-2xl font-bold mb-1">Bienvenido a EduTrack</h2>
          <p className="text-blue-200 text-sm">
            Gestiona tus prácticas preprofesionales desde aquí.
          </p>
        </div>

        {/* Progreso de horas si hay práctica activa */}
        {activa && (
          <HorasProgress solicitudId={activa.id} horasRequeridas={480} />
        )}

        {/* Mis solicitudes */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-700">Mis Solicitudes</h3>
            <Link
              to="/estudiante/solicitudes"
              className="text-sm text-blue-600 hover:underline"
            >
              Ver todas →
            </Link>
          </div>

          {loading ? (
            <p className="text-slate-400 text-sm">Cargando...</p>
          ) : solicitudes?.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400 text-sm mb-3">
                Aún no tienes solicitudes de práctica.
              </p>
              <Link
                to="/estudiante/solicitudes"
                className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-800 transition"
              >
                + Nueva solicitud
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {solicitudes?.slice(0, 4).map(s => (
                <div
                  key={s.id}
                  className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {s.empresa?.nombre || 'Empresa'}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatDate(s.fechaInicio)} — {formatDate(s.fechaFin)}
                    </p>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${BADGE[s.estado]}`}>
                    {s.estado}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Accesos rápidos */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { to: '/estudiante/solicitudes',  icon: '📋', label: 'Nueva Solicitud',  color: 'bg-blue-50   border-blue-200'   },
            { to: '/estudiante/documentos',   icon: '📁', label: 'Mis Documentos',   color: 'bg-green-50  border-green-200'  },
            { to: '/estudiante/horas',        icon: '⏱️', label: 'Registrar Horas',  color: 'bg-purple-50 border-purple-200' },
            { to: '/estudiante/evaluaciones', icon: '⭐', label: 'Mis Evaluaciones', color: 'bg-yellow-50 border-yellow-200' },
          ].map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 p-4 rounded-xl border ${item.color} hover:shadow-sm transition`}
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="text-sm font-medium text-slate-700">{item.label}</span>
            </Link>
          ))}
        </div>

      </div>
    </MainLayout>
  )
}

export default EstudianteDashboard