// Fila de solo lectura: icono, etiqueta y valor
const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="perfil__row">
    <div className="perfil__row-icon"><Icon size={15} /></div>
    <div className="perfil__row-text">
      <span className="perfil__row-label">{label}</span>
      <span className="perfil__row-value">{value || '—'}</span>
    </div>
  </div>
)

export default InfoRow
