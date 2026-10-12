// Aviso de éxito o error dentro de una sección del perfil
import { Aviso } from '../../../../shared/ui'

const AlertaPerfil = ({ type, children }) => <Aviso tono={type === 'success' ? 'ok' : 'peligro'}>{children}</Aviso>

export default AlertaPerfil
