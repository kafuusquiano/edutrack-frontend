// Foto de perfil: subir, cambiar o eliminar (máx. 2 MB, JPG/PNG/WEBP)
import { useRef, useState } from 'react'
import { AlertCircle, Camera, Loader, Trash2, Upload, X } from 'lucide-react'
import { eliminarFotoPerfil, uploadFotoPerfil } from '../api/usuarioApi'
import { getInitials } from '../../../shared/utils/presentacion'

const AvatarUpload = ({ user, avatarClass, onFotoUpdated }) => {
  const fileRef = useRef(null)
  const [loading,  setLoading]  = useState(false)
  const [preview,  setPreview]  = useState(null)
  const [showMenu, setShowMenu] = useState(false)
  const [error,    setError]    = useState('')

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
    setLoading(true); setError(''); setShowMenu(false)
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
    setLoading(true); setError(''); setShowMenu(false)
    try { await eliminarFotoPerfil(user.id); onFotoUpdated(null) }
    catch { setError('Error al eliminar la foto') }
    finally { setLoading(false) }
  }

  const fotoSrc = preview || user?.fotoPerfil

  return (
    <div className="perfil__avatar-wrap">
      <div
        className={`perfil__avatar ${!fotoSrc ? avatarClass : ''} perfil__avatar--clickable`}
        onClick={() => !loading && setShowMenu(v => !v)}
      >
        {loading
          ? <Loader size={24} className="perfil__avatar-loader" />
          : fotoSrc
            ? <img src={fotoSrc} alt="Foto de perfil" className="perfil__avatar-img" referrerPolicy="no-referrer" />
            : getInitials(user?.nombre)}
        {!loading && <div className="perfil__avatar-overlay"><Camera size={18} /></div>}
      </div>

      {showMenu && (
        <div className="perfil__avatar-menu">
          <button className="perfil__avatar-menu-item"
            onClick={() => { setShowMenu(false); fileRef.current?.click() }}>
            <Upload size={14} />{user?.fotoPerfil ? 'Cambiar foto' : 'Subir foto'}
          </button>
          {user?.fotoPerfil && (
            <button className="perfil__avatar-menu-item perfil__avatar-menu-item--danger"
              onClick={handleEliminar}>
              <Trash2 size={14} />Eliminar foto
            </button>
          )}
          <button className="perfil__avatar-menu-item perfil__avatar-menu-item--cancel"
            onClick={() => setShowMenu(false)}>
            <X size={14} />Cancelar
          </button>
        </div>
      )}

      {error && <div className="perfil__avatar-error"><AlertCircle size={12} /> {error}</div>}
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }} onChange={handleFileChange} />
    </div>
  )
}

export default AvatarUpload
