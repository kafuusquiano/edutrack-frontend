// Lista de convenios próximos a vencer
import { getConveniosPorVencer } from '../../../api/convenioApi'
import useFetch from '../../../hooks/useFetch'
import { formatDate, diasRestantes } from '../../../utils/formatDate'

const ConveniosPorVencer = () => {
  const { data, loading } = useFetch(getConveniosPorVencer)

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
         Convenios por vencer
      </h3>
      {loading ? <p className="text-sm text-slate-400">Cargando...</p> :
        data?.length === 0 ? <p className="text-sm text-slate-400 text-center py-4">Sin alertas pendientes </p> :
        <div className="space-y-3">
          {data?.map(c => {
            const dias = diasRestantes(c.fechaFin)
            return (
              <div key={c.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-slate-800">{c.empresa?.nombre}</p>
                  <p className="text-xs text-slate-400">Vence: {formatDate(c.fechaFin)}</p>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full
                  ${dias <= 15 ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {dias}d
                </span>
              </div>
            )
          })}
        </div>
      }
    </div>
  )
}

export default ConveniosPorVencer