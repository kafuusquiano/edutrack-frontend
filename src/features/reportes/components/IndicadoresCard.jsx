// src/features/reportes/components/IndicadoresCard.jsx
import './IndicadoresCard.css'

const COLOR_MAP = {
  'bg-blue-50 border-blue-200':     'indicador-card--blue',
  'bg-green-50 border-green-200':   'indicador-card--green',
  'bg-purple-50 border-purple-200': 'indicador-card--purple',
  'bg-yellow-50 border-yellow-200': 'indicador-card--yellow',
}

const IndicadoresCard = ({ titulo, valor, subtitulo, icon, color = 'bg-blue-50 border-blue-200' }) => {
  const colorClass = COLOR_MAP[color] || 'indicador-card--blue'

  return (
    <div className={`indicador-card ${colorClass}`}>
      <div className="indicador-card__inner">
        <div>
          <p className="indicador-card__titulo">{titulo}</p>
          <p className="indicador-card__valor">{valor}</p>
          {subtitulo && <p className="indicador-card__subtitulo">{subtitulo}</p>}
        </div>
        <span className="indicador-card__icon">{icon}</span>
      </div>
    </div>
  )
}

export default IndicadoresCard