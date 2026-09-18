// src/features/reportes/components/IndicadoresCard.jsx
import './IndicadoresCard.css'

const IconArrowUp = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="19" x2="12" y2="5"/>
    <polyline points="5 12 12 5 19 12"/>
  </svg>
)
const IconArrowDown = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/>
    <polyline points="19 12 12 19 5 12"/>
  </svg>
)

const IndicadoresCard = ({ titulo, valor, subtitulo, mod = 'blue', Icon, trend }) => (
  <div className={`ind-card ind-card--${mod}`}>

    {Icon && (
      <span className={`ind-card__icon ind-card__icon--${mod}`}>
        <Icon />
      </span>
    )}

    <p className="ind-card__valor">{valor}</p>
    <p className="ind-card__titulo">{titulo}</p>
    {subtitulo && <p className="ind-card__subtitulo">{subtitulo}</p>}

    {trend && (
      <div className={`ind-card__trend ind-card__trend--${trend.positivo ? 'up' : 'down'}`}>
        {trend.positivo ? <IconArrowUp /> : <IconArrowDown />}
        <span>{trend.valor}</span>
      </div>
    )}

  </div>
)

export default IndicadoresCard