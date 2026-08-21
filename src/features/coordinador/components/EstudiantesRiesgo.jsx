// Estudiantes en riesgo de no completar horas
import { getEstudiantesRiesgo } from '../../../api/reporteApi'
import useFetch from '../../../hooks/useFetch'

const EstudiantesRiesgo = () => {
  const { data, loading } = useFetch(getEstudiantesRiesgo)

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
         Estudiantes en riesgo
      </h3>
      {loading ? <p className="text-sm text-slate-400">Cargando...</p> :
        data?.length === 0 ? <p className="text-sm text-slate-400 text-center py-4">Sin estudiantes en riesgo </p> :
        <div className="space-y-3">
          {data?.map(e => (
            <div key={e.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
              <div>
                <p className="text-sm font-medium text-slate-800">{e.nombre}</p>
                <p className="text-xs text-slate-400">{e.horasAcumuladas} / {e.horasRequeridas} hrs</p>
              </div>
              <div className="w-24 bg-slate-100 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-red-400"
                  style={{ width: `${Math.min((e.horasAcumuladas / e.horasRequeridas) * 100, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      }
    </div>
  )
}

export default EstudiantesRiesgo