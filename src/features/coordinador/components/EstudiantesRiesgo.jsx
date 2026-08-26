import { AlertOctagon } from 'lucide-react'
import { getEstudiantesRiesgo } from '../../../api/reporteApi'
import useFetch from '../../../hooks/useFetch'
import '../../../assets/styles/dashboard.css'

const EstudiantesRiesgo = () => {
  const { data, loading } = useFetch(getEstudiantesRiesgo)

  return (
    <div className="panel">
      <div className="panel__header">
        <h3 className="panel__title" style={{ display:'flex', alignItems:'center', gap:'.4rem' }}>
          <AlertOctagon size={16} style={{ color:'var(--color-danger)' }} />
          Estudiantes en riesgo
        </h3>
      </div>

      {loading ? (
        <p className="loading-text">Cargando...</p>
      ) : !data?.length ? (
        <p className="loading-text" style={{ textAlign:'center', padding:'1.5rem 0' }}>
          Sin estudiantes en riesgo ✅
        </p>
      ) : (
        <div className="alert-list">
          {data.map(e => {
            const pct = Math.min((e.horasAcumuladas / e.horasRequeridas) * 100, 100)
            return (
              <div key={e.id} className="alert-item">
                <div>
                  <p className="alert-item__name">{e.nombre}</p>
                  <p className="alert-item__sub">{e.horasAcumuladas} / {e.horasRequeridas} hrs</p>
                </div>
                <div className="progress-bar" style={{ width:'6rem' }}>
                  <div className="progress-bar__fill progress-bar__fill--red"
                    style={{ width:`${pct}%`, background:'var(--color-danger)' }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default EstudiantesRiesgo