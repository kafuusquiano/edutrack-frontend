// Campo editable del perfil (los bloqueados, como el correo, se muestran pero no se cambian)
import { Campo } from '../../../../shared/ui'

const EditField = ({ label, name, value, onChange, disabled, type = 'text', placeholder }) => (
  <Campo etiqueta={label} type={type} name={name} value={value ?? ''} onChange={onChange} disabled={disabled}
    placeholder={placeholder} autoComplete="off" ayuda={disabled ? 'No se puede cambiar desde aquí.' : undefined} />
)

export default EditField
