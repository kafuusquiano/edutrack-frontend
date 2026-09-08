// src/features/auth/components/Perfiles.jsx
import { useState, useRef, useEffect } from 'react'
import { getMiEmpresa, updateMiEmpresa } from '../../../api/empresaApi'
import MainLayout from '../../../components/layout/MainLayout'
import { useAuthContext } from '../AuthContext'
import { useAuth } from '../hooks/useAuth'
import { useNotification } from '../../../context/NotificationContext'
import {
  getPerfil, updatePerfil, solicitarCodigoPassword, cambiarPassword,
  uploadFotoPerfil, eliminarFotoPerfil, toggle2FA
} from '../../../api/usuarioApi'
import {
  Mail, BookOpen, Hash, GraduationCap, LogOut,
  ShieldCheck, ShieldOff, Building2, Briefcase, Edit2, X,
  Check, KeyRound, Eye, EyeOff, Send, AlertCircle,
  CheckCircle2, Clock, User as UserIcon, Calendar,
  Camera, Trash2, Upload, Loader
} from 'lucide-react'
import './Perfiles.css'
import SeccionAsistenteConfig from '../../asistente/components/SeccionAsistenteConfig'

const getInitials = (nombre) =>
  nombre ? nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?'

const formatDate = (dateStr) => {
  if (!dateStr) return null
  return new Date(dateStr).toLocaleDateString('es-PE', {
    year: 'numeric', month: 'long', day: 'numeric'
  })
}

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="perfil__row">
    <div className="perfil__row-icon"><Icon size={15} /></div>
    <div className="perfil__row-text">
      <span className="perfil__row-label">{label}</span>
      <span className="perfil__row-value">{value || '—'}</span>
    </div>
  </div>
)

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

const Alert = ({ type, children }) => (
  <div className={`perfil__alert perfil__alert--${type}`}>
    {type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
    <span>{children}</span>
  </div>
)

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
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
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
        {loading ? <Loader size={24} className="perfil__avatar-loader" />
          : fotoSrc ? <img src={fotoSrc} alt="Foto de perfil" className="perfil__avatar-img" referrerPolicy="no-referrer" />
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

const CambiarPasswordSection = () => {
  const [step,     setStep]     = useState('idle')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ codigo: '', nuevaPassword: '', confirmarPassword: '' })
  const setField = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  const handleSolicitarCodigo = async () => {
    setLoading(true); setError('')
    try { await solicitarCodigoPassword(); setStep('enter-code') }
    catch (e) { setError(e.response?.data?.message || 'Error al enviar el código') }
    finally { setLoading(false) }
  }

  const handleCambiarPassword = async () => {
    if (form.nuevaPassword !== form.confirmarPassword) { setError('Las contraseñas no coinciden'); return }
    if (form.nuevaPassword.length < 6) { setError('La contraseña debe tener al menos 6 caracteres'); return }
    setLoading(true); setError('')
    try {
      await cambiarPassword(form); setStep('done')
      setForm({ codigo: '', nuevaPassword: '', confirmarPassword: '' })
    } catch (e) { setError(e.response?.data?.message || 'Código incorrecto o expirado') }
    finally { setLoading(false) }
  }

  const handleReset = () => {
    setStep('idle'); setError('')
    setForm({ codigo: '', nuevaPassword: '', confirmarPassword: '' })
  }

  if (step === 'idle') return (
    <button className="perfil__btn perfil__btn--secondary" onClick={() => setStep('confirm-send')}>
      <KeyRound size={15} /> Cambiar contraseña
    </button>
  )
  if (step === 'done') return (
    <div className="perfil__pass-success">
      <CheckCircle2 size={18} /><span>Contraseña actualizada correctamente</span>
    </div>
  )

  return (
    <div className="perfil__pass-box">
      <div className="perfil__pass-header">
        <div className="perfil__pass-title"><KeyRound size={15} /><span>Cambiar contraseña</span></div>
        <button className="perfil__icon-btn" onClick={handleReset}><X size={15} /></button>
      </div>
      {step === 'confirm-send' && (<>
        <p className="perfil__pass-hint"><Clock size={13} />Enviaremos un código de 6 dígitos a tu correo. Válido por 10 minutos.</p>
        {error && <Alert type="error">{error}</Alert>}
        <button className="perfil__btn perfil__btn--primary" onClick={handleSolicitarCodigo} disabled={loading}>
          <Send size={14} />{loading ? 'Enviando...' : 'Enviar código al correo'}
        </button>
      </>)}
      {step === 'enter-code' && (<>
        <Alert type="success">Código enviado. Revisa tu bandeja de entrada.</Alert>
        <div className="perfil__pass-fields">
          <label className="perfil__field">
            <span className="perfil__field-label"><KeyRound size={13} /> Código de verificación</span>
            <input className="perfil__field-input perfil__field-input--code" placeholder="000000"
              maxLength={6} value={form.codigo} onChange={setField('codigo')} autoComplete="one-time-code" />
          </label>
          <label className="perfil__field">
            <span className="perfil__field-label"><KeyRound size={13} /> Nueva contraseña</span>
            <div className="perfil__pass-wrapper">
              <input className="perfil__field-input" type={showPass ? 'text' : 'password'}
                placeholder="Mínimo 6 caracteres" value={form.nuevaPassword} onChange={setField('nuevaPassword')} />
              <button className="perfil__eye" type="button" onClick={() => setShowPass(v => !v)} tabIndex={-1}>
                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </label>
          <label className="perfil__field">
            <span className="perfil__field-label"><Check size={13} /> Confirmar contraseña</span>
            <input className="perfil__field-input" type="password" placeholder="Repite la contraseña"
              value={form.confirmarPassword} onChange={setField('confirmarPassword')} />
          </label>
        </div>
        {error && <Alert type="error">{error}</Alert>}
        <div className="perfil__pass-actions">
          <button className="perfil__btn perfil__btn--ghost"
            onClick={() => { setStep('confirm-send'); setError('') }} disabled={loading}>
            Reenviar código
          </button>
          <button className="perfil__btn perfil__btn--primary" onClick={handleCambiarPassword}
            disabled={loading || !form.codigo || !form.nuevaPassword}>
            <Check size={14} />{loading ? 'Guardando...' : 'Confirmar cambio'}
          </button>
        </div>
      </>)}
    </div>
  )
}

const PerfilBase = ({ title, avatarClass, badgeClass, badgeLabel, viewFields, editFields, extraSection }) => {
  const { user: ctxUser, updateUser } = useAuthContext()
  const { handleLogout } = useAuth()
  const [user,    setUser]    = useState(ctxUser)
  const [editing, setEditing] = useState(false)
  const [form,    setForm]    = useState({})
  const [loading, setLoading] = useState(false)
  const [saveOk,  setSaveOk]  = useState(false)
  const [error,   setError]   = useState('')

  useEffect(() => {
    getPerfil().then(res => setUser(res.data.data)).catch(() => {})
  }, [])

  const openEdit = () => {
    setForm({
      nombre: user?.nombre ?? '', carrera: user?.carrera ?? '',
      ciclo: user?.ciclo ?? '', ruc: user?.ruc ?? '', sector: user?.sector ?? '',
    })
    setEditing(true); setSaveOk(false); setError('')
  }

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSave = async () => {
    if (!form.nombre?.trim()) { setError('El nombre es obligatorio'); return }
    setLoading(true); setError('')
    try {
      const res = await updatePerfil(user.id, form)
      const updated = res.data.data
      setUser(prev => ({ ...prev, ...updated }))
      updateUser(updated)
      setEditing(false); setSaveOk(true)
      setTimeout(() => setSaveOk(false), 4000)
    } catch (e) {
      setError(e.response?.data?.message || 'Error al guardar los cambios')
    } finally { setLoading(false) }
  }

  const handleFotoUpdated = (nuevaUrl) => {
    setUser(prev => ({ ...prev, fotoPerfil: nuevaUrl }))
    updateUser({ fotoPerfil: nuevaUrl })
  }

  return (
    <MainLayout title={title}>
      <div className="perfil">
        <div className="perfil__card">
          <AvatarUpload user={user} avatarClass={avatarClass} onFotoUpdated={handleFotoUpdated} />
          <div className="perfil__nombre">{user?.nombre}</div>
          <span className={`perfil__badge ${badgeClass}`}>{badgeLabel}</span>
          {user?.creadoEn && (
            <div className="perfil__since">
              <Calendar size={12} />Miembro desde {formatDate(user.creadoEn)}
            </div>
          )}
          <p className="perfil__avatar-tip">Toca la foto para cambiarla</p>
        </div>

        <div className="perfil__section">
          <div className="perfil__section-header">
            <h3 className="perfil__section-title">Información personal</h3>
            {!editing ? (
              <button className="perfil__icon-btn" onClick={openEdit}><Edit2 size={14} /></button>
            ) : (
              <div className="perfil__action-row">
                <button className="perfil__icon-btn perfil__icon-btn--cancel"
                  onClick={() => { setEditing(false); setError('') }}><X size={14} /></button>
                <button className="perfil__icon-btn perfil__icon-btn--save"
                  onClick={handleSave} disabled={loading}>
                  {loading ? '…' : <Check size={14} />}
                </button>
              </div>
            )}
          </div>
          {saveOk && <Alert type="success">Cambios guardados correctamente</Alert>}
          {error   && <Alert type="error">{error}</Alert>}
          {!editing ? (
            <div className="perfil__data">
              {viewFields(user).map(({ icon, label, value }) => (
                <InfoRow key={label} icon={icon} label={label} value={value} />
              ))}
            </div>
          ) : (
            <div className="perfil__edit-form">
              {editFields.map(({ icon, label, name, disabled, type, placeholder }) => (
                <EditField key={name} icon={icon} label={label} name={name}
                  value={form[name]} onChange={handleChange} disabled={disabled}
                  type={type} placeholder={placeholder} />
              ))}
            </div>
          )}
        </div>

        {/* Sección extra opcional (solo empresa) */}
        {extraSection && extraSection}

          <SeccionAsistenteConfig />
        <div className="perfil__section">
          <h3 className="perfil__section-title">Seguridad</h3>
          <Toggle2FASection
            user={user}
            onToggle={(v) => updateUser({ dosFactores: v })}
          />
          <CambiarPasswordSection />
        </div>

        <button className="perfil__logout" type="button" onClick={handleLogout}>
          <LogOut size={15} /> Cerrar sesión
        </button>
      </div>
    </MainLayout>
  )
}

/* ── Sección de contacto empresarial (componente separado) ── */
const SeccionContactoEmpresa = () => {
  const { success, error } = useNotification()
  const [empresa,  setEmpresa]  = useState(null)
  const [editEmp,  setEditEmp]  = useState(false)
  const [loadEmp,  setLoadEmp]  = useState(false)
  const [formEmp,  setFormEmp]  = useState({
    direccion: '', telefono: '', contactoNombre: '', contactoEmail: ''
  })

  useEffect(() => {
    getMiEmpresa()
      .then(res => {
        const data = res.data?.data ?? res.data
        setEmpresa(data)
        setFormEmp({
          direccion:      data.direccion      || '',
          telefono:       data.telefono       || '',
          contactoNombre: data.contactoNombre || '',
          contactoEmail:  data.contactoEmail  || '',
        })
      })
      .catch(() => {})
  }, [])

  const onChangeEmp = e => setFormEmp(f => ({ ...f, [e.target.name]: e.target.value }))

  const saveEmpresa = async () => {
    setLoadEmp(true)
    try {
      await updateMiEmpresa(formEmp)
      success('Datos de empresa actualizados')
      setEditEmp(false)
      const res = await getMiEmpresa()
      setEmpresa(res.data?.data ?? res.data)
    } catch { error('Error al actualizar') }
    finally { setLoadEmp(false) }
  }

  return (
    <div className="perfil__section">
      <div className="perfil__section-header">
        <h3 className="perfil__section-title">Datos de contacto empresarial</h3>
        {!editEmp ? (
          <button className="perfil__icon-btn" onClick={() => setEditEmp(true)}>
            <Edit2 size={14} />
          </button>
        ) : (
          <div className="perfil__action-row">
            <button className="perfil__icon-btn perfil__icon-btn--cancel"
              onClick={() => setEditEmp(false)}><X size={14} /></button>
            <button className="perfil__icon-btn perfil__icon-btn--save"
              onClick={saveEmpresa} disabled={loadEmp}>
              {loadEmp ? '…' : <Check size={14} />}
            </button>
          </div>
        )}
      </div>

      {!editEmp ? (
        <div className="perfil__data">
          <InfoRow icon={Building2} label="Dirección"      value={empresa?.direccion}      />
          <InfoRow icon={Mail}      label="Teléfono"        value={empresa?.telefono}       />
          <InfoRow icon={UserIcon}  label="Contacto"        value={empresa?.contactoNombre} />
          <InfoRow icon={Mail}      label="Email contacto"  value={empresa?.contactoEmail}  />
        </div>
      ) : (
        <div className="perfil__edit-form">
          <EditField icon={Building2} label="Dirección"       name="direccion"      value={formEmp.direccion}      onChange={onChangeEmp} />
          <EditField icon={Mail}      label="Teléfono"         name="telefono"       value={formEmp.telefono}       onChange={onChangeEmp} />
          <EditField icon={UserIcon}  label="Nombre contacto"  name="contactoNombre" value={formEmp.contactoNombre} onChange={onChangeEmp} />
          <EditField icon={Mail}      label="Email contacto"   name="contactoEmail"  value={formEmp.contactoEmail}  onChange={onChangeEmp} />
        </div>
      )}
    </div>
  )
}


      const Toggle2FASection = ({ user, onToggle }) => {
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [activo,  setActivo]  = useState(user?.dosFactores ?? false)
 
  const handleToggle = async () => {
    setLoading(true); setError('')
    try {
      await toggle2FA(!activo)
      setActivo(v => !v)
      onToggle?.(!activo)
    } catch (e) {
      setError(e.response?.data?.message || 'Error al cambiar configuración')
    } finally { setLoading(false) }
  }
 
  return (
    <div className="perfil__2fa">
      <div className="perfil__2fa-info">
        {activo ? <ShieldCheck size={18} color="#16a34a" /> : <ShieldOff size={18} color="#9ca3af" />}
        <div>
          <p className="perfil__2fa-title">Verificación en 2 pasos</p>
          <p className="perfil__2fa-desc">
            {activo
              ? 'Activa — recibirás un código por correo al iniciar sesión'
              : 'Inactiva — solo necesitas tu contraseña'}
          </p>
        </div>
      </div>
      {error && <Alert type="error">{error}</Alert>}
      <button
        className={`perfil__2fa-btn ${activo ? 'perfil__2fa-btn--off' : 'perfil__2fa-btn--on'}`}
        onClick={handleToggle}
        disabled={loading}
      >
        {loading ? '...' : activo ? 'Desactivar' : 'Activar'}
      </button>
    </div>
  )
}




/* ─────────────────────────────────────────────
   Exports por rol
───────────────────────────────────────────── */
export const PerfilEstudiantePage = () => (
  <PerfilBase
    title="Mi Perfil"
    avatarClass="perfil__avatar--estudiante"
    badgeClass="perfil__badge--estudiante"
    badgeLabel="Estudiante"
    viewFields={(u) => [
      { icon: Mail,          label: 'Correo',  value: u?.email   },
      { icon: BookOpen,      label: 'Carrera', value: u?.carrera },
      { icon: Hash,          label: 'Ciclo',   value: u?.ciclo ? `${u.ciclo}° ciclo` : null },
      { icon: GraduationCap, label: 'Rol',     value: 'Estudiante' },
    ]}
    editFields={[
      { icon: UserIcon, label: 'Nombre completo', name: 'nombre',  disabled: false },
      { icon: Mail,     label: 'Correo',           name: 'email',   disabled: true  },
      { icon: BookOpen, label: 'Carrera',           name: 'carrera', disabled: false },
      { icon: Hash,     label: 'Ciclo',             name: 'ciclo',   disabled: false, placeholder: 'Ej: 5' },
    ]}
  />
)

export const PerfilEmpresaPage = () => (
  <PerfilBase
    title="Perfil de Empresa"
    avatarClass="perfil__avatar--empresa"
    badgeClass="perfil__badge--empresa"
    badgeLabel="Empresa"
    viewFields={(u) => [
      { icon: Mail,      label: 'Correo', value: u?.email  },
      { icon: Building2, label: 'RUC',    value: u?.ruc    },
      { icon: Briefcase, label: 'Sector', value: u?.sector },
    ]}
    editFields={[
      { icon: UserIcon,  label: 'Razón social', name: 'nombre', disabled: false },
      { icon: Mail,      label: 'Correo',        name: 'email',  disabled: true  },
      { icon: Building2, label: 'RUC',           name: 'ruc',    disabled: false },
      { icon: Briefcase, label: 'Sector',         name: 'sector', disabled: false },
    ]}
    extraSection={<SeccionContactoEmpresa />}
  />
)

export const PerfilCoordinadorPage = () => (
  <PerfilBase
    title="Mi Perfil"
    avatarClass="perfil__avatar--coordinador"
    badgeClass="perfil__badge--coordinador"
    badgeLabel="Coordinador"
    viewFields={(u) => [
      { icon: Mail,        label: 'Correo', value: u?.email },
      { icon: ShieldCheck, label: 'Rol',    value: 'Coordinador' },
    ]}
    editFields={[
      { icon: UserIcon, label: 'Nombre completo', name: 'nombre', disabled: false },
      { icon: Mail,     label: 'Correo',           name: 'email',  disabled: true  },
    ]}
  />
)