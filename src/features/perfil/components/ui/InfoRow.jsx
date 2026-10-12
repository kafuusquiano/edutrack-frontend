// Fila de solo lectura: icono, etiqueta y valor (dentro de un <dl className="pf-datos">)
const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="pf-dato">
    <dt><Icon size={16} aria-hidden="true" />{label}</dt>
    <dd>{value || '—'}</dd>
  </div>
)

export default InfoRow
