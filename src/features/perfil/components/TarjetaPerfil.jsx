// Tarjeta lateral del perfil: foto, nombre, rol y antigüedad
import { Calendar } from 'lucide-react'
import AvatarUpload from './AvatarUpload'
import { usePerfil } from '../context/PerfilContext'
import { formatFechaLarga } from '../../../shared/utils/presentacion'

const TarjetaPerfil = ({ avatarClass, badgeClass, badgeLabel }) => {
  const { usuario, actualizarUsuario } = usePerfil()

  return (
    <aside className="perfil__aside">
      <div className="perfil__card">
        <AvatarUpload
          user={usuario}
          avatarClass={avatarClass}
          onFotoUpdated={(fotoPerfil) => actualizarUsuario({ fotoPerfil })}
        />
        <div className="perfil__nombre">{usuario?.nombre}</div>
        <span className={`perfil__badge ${badgeClass}`}>{badgeLabel}</span>
        {usuario?.creadoEn && (
          <div className="perfil__since">
            <Calendar size={12} />Miembro desde {formatFechaLarga(usuario.creadoEn)}
          </div>
        )}
        <p className="perfil__avatar-tip">Toca la foto para cambiarla</p>
      </div>
    </aside>
  )
}

export default TarjetaPerfil
