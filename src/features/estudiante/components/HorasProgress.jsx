import { getTotalHoras } from '../../../api/horasApi'
import useFetch from '../../../hooks/useFetch'
import '../../../assets/styles/dashboard.css'

const HorasProgress = ({ solicitudId, horasRequeridas = 480 }) => {
  const { data, loading } = useFetch(() => getTotalHoras(solicitudId), [solicitudId])
  if (loading) return null

  const total = data?.total || 0
  const pct   = Math.min(Math.round((total / horasRequeridas) * 100), 100)
  const fill  = pct >= 100 ? 'green' : pct >= 50 ? 'blue' : 'yellow'

  return (
    <div className="progress-wrap">
      <div className="progress-header">
        <h3 className="progress-header__title">Progreso de Horas</h3>
        <span className="progress-header__val">{total} / {horasRequeridas} hrs</span>
      </div>
      <div className="progress-bar">
        <div className={`progress-bar__fill progress-bar__fill--${fill}`}
          style={{ width:`${pct}%` }} />
      </div>
      <p className="progress-caption">
        {pct}% completado{pct >= 100 && ' · ✅ ¡Horas completadas!'}
      </p>
    </div>
  )
}

export default HorasProgress