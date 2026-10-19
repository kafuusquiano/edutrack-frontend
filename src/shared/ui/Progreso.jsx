// Avance medible (horas aprobadas de una práctica, cupos…) con su cifra en columnas tabulares.
import { t, tx } from '../i18n'
import './Progreso.css'

const Progreso = ({ valor = 0, total = 0, unidad = 'h', etiqueta, compacto = false, className = '' }) => {
  const pct = total > 0 ? Math.min(100, Math.round((valor / total) * 100)) : 0
  const ahora = Math.min(Math.max(valor, 0), total)  // aria-valuenow no puede pasar del máximo (p. ej. 470 de 460 h)
  return (
    <div className={`ui-progreso ${compacto ? 'ui-progreso--compacto' : ''} ${pct >= 100 ? 'es-completo' : ''} ${className}`}>
      <div className="ui-progreso__cifras">
        <span className="ui-progreso__valor">{valor}<span className="ui-progreso__total"> / {total} {unidad}</span></span>
        {!compacto && <span className="ui-progreso__pct">{pct} %</span>}
      </div>
      <div className="ui-progreso__pista" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={ahora}
        aria-label={tx(etiqueta) || t('{{valor}} de {{total}} {{unidad}}', { valor, total, unidad })}>
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default Progreso
