// Aviso de éxito o error dentro de una sección del perfil
import { AlertCircle, CheckCircle2 } from 'lucide-react'

const AlertaPerfil = ({ type, children }) => (
  <div className={`perfil__alert perfil__alert--${type}`}>
    {type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
    <span>{children}</span>
  </div>
)

export default AlertaPerfil
