// Foto de perfil o iniciales
import './comunicacion.css'
import { getInitials } from '../../../shared/utils/presentacion'

const Avatar = ({ nombre, foto, tamano = 36 }) => (
  <span className="com-avatar" style={{ width: tamano, height: tamano, fontSize: tamano * 0.38 }} aria-hidden="true">
    {foto ? <img src={foto} alt="" referrerPolicy="no-referrer" /> : getInitials(nombre)}
  </span>
)

export default Avatar
