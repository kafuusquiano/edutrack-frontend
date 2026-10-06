// Foto de perfil o iniciales
import './comunicacion.css'

const iniciales = (nombre = '') =>
  nombre.split(' ').filter(Boolean).map(p => p[0]).join('').slice(0, 2).toUpperCase() || '?'

const Avatar = ({ nombre, foto, tamano = 36 }) => (
  <span className="com-avatar" style={{ width: tamano, height: tamano, fontSize: tamano * 0.38 }} aria-hidden="true">
    {foto ? <img src={foto} alt="" referrerPolicy="no-referrer" /> : iniciales(nombre)}
  </span>
)

export default Avatar
