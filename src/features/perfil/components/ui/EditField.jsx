// Campo editable con icono y etiqueta
const EditField = ({ icon: Icon, label, name, value, onChange, disabled, type = 'text', placeholder }) => (
  <label className="perfil__field">
    <span className="perfil__field-label"><Icon size={13} /> {label}</span>
    <input
      className={`perfil__field-input ${disabled ? 'perfil__field-input--disabled' : ''}`}
      type={type} name={name} value={value ?? ''} onChange={onChange}
      disabled={disabled} placeholder={placeholder || label} autoComplete="off"
    />
  </label>
)

export default EditField
