// Fila de solo lectura: icono, etiqueta y valor (dentro de un <dl className="pf-datos">)
import { tx } from '../../../../shared/i18n'

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="pf-dato">
    <dt><Icon size={16} aria-hidden="true" />{tx(label)}</dt>
    <dd>{tx(value) || '—'}</dd>
  </div>
)

export default InfoRow
