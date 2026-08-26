import { AlertTriangle } from 'lucide-react'
import { getConveniosPorVencer } from '../../../api/convenioApi'
import useFetch from '../../../hooks/useFetch'
import { formatDate, diasRestantes } from '../../../utils/formatDate'
import '../../../assets/styles/dashboard.css'

const ConveniosPorVencer = () => {
  const { data, loading } = useFetch(getConveniosPorVencer)

  return (
    <div className="panel">
      <div className="panel__header">
        <h3 className="panel__title" style={{ display:'flex', alignItems:'center', gap:'.4rem' }}>
          <AlertTriangle size={16} style={{ color:'var(--color-warning)' }} />
          Convenios por vencer
        </h3>
      </div>

      {loading ? (
        <p className="loading-text">Cargando...</p>
      ) : !data?.length ? (
        <p className="loading-text" style={{ textAlign:'center', padding:'1.5rem 0' }}>
          Sin alertas pendientes ✅
        </p>
      ) : (
        <div className="alert-list">
          {data.map(c => {
            const dias = diasRestantes(c.fechaFin)
            return (
              <div key={c.id} className="alert-item">
                <div>
                  <p className="alert-item__name">{c.empresa?.nombre}</p>
                  <p className="alert-item__sub">Vence: {formatDate(c.fechaFin)}</p>
                </div>
                <span className={`badge badge--${dias <= 15 ? 'red' : 'yellow'}`}>
                  {dias}d
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ConveniosPorVencer
