// Barra de progreso de horas acumuladas
import { getTotalHoras } from '../../../api/horasApi'
import useFetch from '../../../hooks/useFetch'

const HorasProgress = ({ solicitudId, horasRequeridas = 480 }) => {
  const { data, loading } = useFetch(() => getTotalHoras(solicitudId), [solicitudId])

  const total   = data?.total || 0
  const pct     = Math.min(Math.round((total / horasRequeridas) * 100), 100)
  const color   = pct >= 100 ? 'bg-green-500' : pct >= 50 ? 'bg-blue-500' : 'bg-yellow-500'

  if (loading) return null

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-slate-700">Progreso de Horas</h3>
        <span className="text-sm font-bold text-slate-600">
          {total} / {horasRequeridas} hrs
        </span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-4">
        <div
          className={`h-4 rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-slate-400 mt-2">
        {pct}% completado
        {pct >= 100 && '  ¡Horas completadas!'}
      </p>
    </div>
  )
}

export default HorasProgress