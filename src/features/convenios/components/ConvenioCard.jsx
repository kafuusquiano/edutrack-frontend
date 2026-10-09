import { CalendarDays } from 'lucide-react'
import { formatDate, diasRestantes } from '../../../shared/utils/formatDate'
import '../../../shared/styles/dashboard.css'

const ConvenioCard = ({ convenio }) => {
  const dias  = diasRestantes(convenio.fechaFin)
  const mod   = dias <= 30 ? 'red' : dias <= 60 ? 'yellow' : 'green'
  const label = dias > 0 ? `Vence en ${dias} días` : 'Convenio vencido'

  return (
    <div className="convenio-card">
      <div className="convenio-card__header">
        <h4 className="convenio-card__title">{convenio.descripcion}</h4>
        <span className="badge badge--green">VIGENTE</span>
      </div>
      <div className="convenio-card__grid">
        <p>Inicio: <span>{formatDate(convenio.fechaInicio)}</span></p>
        <p>Fin: <span>{formatDate(convenio.fechaFin)}</span></p>
      </div>
      <p className={`convenio-card__dias convenio-card__dias--${mod}`}>
        <CalendarDays size={12} style={{ display:'inline', marginRight:'.25rem', verticalAlign:'middle' }} />
        {label}
      </p>
    </div>
  )
}

export default ConvenioCard