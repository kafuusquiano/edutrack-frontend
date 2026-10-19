// Credencial del perfil (fotocheck): foto, nombre, rol con la franja de su parte y antigüedad
import { CalendarDays } from 'lucide-react'
import AvatarUpload from './AvatarUpload'
import { usePerfil } from '../context/PerfilContext'
import { BandaRol, PARTE_DE_ROL } from '../../../shared/ui'
import { formatFechaLarga } from '../../../shared/utils/presentacion'
import { t } from '../../../shared/i18n'

const TarjetaPerfil = ({ rol, etiqueta }) => {
  const { usuario, actualizarUsuario } = usePerfil()
  const parte = PARTE_DE_ROL[rol] || 'institucion'

  return (
    <aside className={`pf-credencial pf-credencial--${parte}`} aria-label={t('Tu credencial')}>
      <div className="pf-credencial__franja">{usuario?.institucionNombre || 'EduTrack'}</div>
      <div className="pf-credencial__cuerpo">
        <AvatarUpload user={usuario} parte={parte} onFotoUpdated={(fotoPerfil) => actualizarUsuario({ fotoPerfil })} />
        <p className="pf-credencial__nombre">{usuario?.nombre}</p>
        <BandaRol rol={rol} className="pf-credencial__rol">{t(etiqueta)}</BandaRol>
        {usuario?.creadoEn && (
          <p className="pf-credencial__desde"><CalendarDays size={14} aria-hidden="true" />{t('Miembro desde {{fecha}}', { fecha: formatFechaLarga(usuario.creadoEn) })}</p>
        )}
      </div>
    </aside>
  )
}

export default TarjetaPerfil
