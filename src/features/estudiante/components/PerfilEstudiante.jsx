// Tarjeta de perfil del estudiante
import { useAuthContext } from '../../../features/auth/AuthContext'

const PerfilEstudiante = () => {
  const { user } = useAuthContext()

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-14 h-14 rounded-full bg-blue-700 flex items-center justify-center text-white text-xl font-bold">
          {user?.nombre?.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-slate-800">{user?.nombre}</p>
          <p className="text-sm text-slate-500">{user?.email}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-slate-400 text-xs mb-1">Carrera</p>
          <p className="font-medium text-slate-700">{user?.carrera || '—'}</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-slate-400 text-xs mb-1">Ciclo</p>
          <p className="font-medium text-slate-700">{user?.ciclo || '—'}</p>
        </div>
      </div>
    </div>
  )
}

export default PerfilEstudiante