// Foto de perfil: subir, cambiar o eliminar (máx. 2 MB, JPG/PNG/WEBP)
import { useRef, useState } from 'react'
import { Camera, Loader2, Trash2, Upload } from 'lucide-react'
import { eliminarFotoPerfil, uploadFotoPerfil } from '../api/usuarioApi'
import { getInitials } from '../../../shared/utils/presentacion'
import { Aviso, Boton } from '../../../shared/ui'
import { t } from '../../../shared/i18n'

const AvatarUpload = ({ user, parte, onFotoUpdated }) => {
  const fileRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(null)
  const [error,   setError]   = useState('')

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { setError('La imagen no debe superar 2 MB'); return }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Solo se permiten JPG, PNG o WEBP'); return
    }
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target.result)
    reader.readAsDataURL(file)
    setLoading(true); setError('')
    try {
      const res = await uploadFotoPerfil(user.id, file)
      onFotoUpdated(res.data.data.fotoPerfil)
      setPreview(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al subir la imagen')
      setPreview(null)
    } finally {
      setLoading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleEliminar = async () => {
    setLoading(true); setError('')
    try { await eliminarFotoPerfil(user.id); onFotoUpdated(null) }
    catch { setError('Error al eliminar la foto') }
    finally { setLoading(false) }
  }

  const fotoSrc = preview || user?.fotoPerfil

  return (
    <div className="pf-foto">
      <button type="button" className={`pf-foto__marco pf-foto__marco--${parte}`} onClick={() => fileRef.current?.click()}
        disabled={loading} aria-label={t(user?.fotoPerfil ? 'Cambiar foto de perfil' : 'Subir foto de perfil')}>
        {loading
          ? <Loader2 size={24} className="pf-foto__giro" aria-hidden="true" />
          : fotoSrc
            ? <img src={fotoSrc} alt="" className="pf-foto__img" referrerPolicy="no-referrer" />
            : <span aria-hidden="true">{getInitials(user?.nombre)}</span>}
        {!loading && <span className="pf-foto__camara" aria-hidden="true"><Camera size={16} /></span>}
      </button>

      <div className="pf-foto__acciones">
        <Boton tamano="sm" variante="secundario" icono={Upload} onClick={() => fileRef.current?.click()} disabled={loading}>
          {user?.fotoPerfil ? 'Cambiar foto' : 'Subir foto'}
        </Boton>
        {user?.fotoPerfil && (
          <Boton tamano="sm" variante="fantasma" icono={Trash2} className="pf-foto__quitar" onClick={handleEliminar} disabled={loading}
            aria-label="Eliminar foto de perfil" />
        )}
      </div>
      <p className="pf-nota">{t('JPG, PNG o WEBP · máx. 2 MB')}</p>

      {error && <Aviso tono="peligro">{error}</Aviso>}
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleFileChange} />
    </div>
  )
}

export default AvatarUpload
