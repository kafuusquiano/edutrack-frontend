// src/features/auth/components/Perfiles.jsx
import { useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import { useAuthContext } from '../AuthContext'
import { useAuth } from '../hooks/useAuth'
import { updatePerfil, solicitarCodigoPassword, cambiarPassword } from '../../../api/usuarioApi'
import {
  Mail, BookOpen, Hash, GraduationCap, LogOut,
  ShieldCheck, Building2, Briefcase, Edit2, X,
  Check, KeyRound, Eye, EyeOff, Send, AlertCircle,
  CheckCircle2, Clock, User as UserIcon, Calendar
} from 'lucide-react'
import './Perfiles.css'

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const getInitials = (nombre) =>
  nombre
    ? nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

const formatDate = (dateStr) => {
  if (!dateStr) return null
  return new Date(dateStr).toLocaleDateString('es-PE', {
    year: 'numeric', month: 'long', day: 'numeric'
  })
}

/* ─────────────────────────────────────────────
   Sub-componentes reutilizables
───────────────────────────────────────────── */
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
    <span className="perfil__field-label">
      <Icon size={13} /> {label}
    </span>
    <input
      className={`perfil__field-input ${disabled ? 'perfil__field-input--disabled' : ''}`}
      type={type}
      name={name}
      value={value ?? ''}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder || label}
      autoComplete="off"
    />
  </label>
)

const Alert = ({ type, children }) => (
  <div className={`perfil__alert perfil__alert--${type}`}>
    {type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
    <span>{children}</span>
  </div>
)

/* ─────────────────────────────────────────────
   Sección: Cambiar contraseña (2 pasos)
───────────────────────────────────────────── */
const CambiarPasswordSection = () => {
  // step: 'idle' | 'confirm-send' | 'enter-code' | 'done'
  const [step, setStep]       = useState('idle')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({
    codigo: '', nuevaPassword: '', confirmarPassword: ''
  })

  const setField = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  const handleSolicitarCodigo = async () => {
    setLoading(true)
    setError('')
    try {
      await solicitarCodigoPassword()
      setStep('enter-code')
    } catch (e) {
      setError(e.response?.data?.message || 'Error al enviar el código')
    } finally {
      setLoading(false)
    }
  }

  const handleCambiarPassword = async () => {
    if (form.nuevaPassword !== form.confirmarPassword) {
      setError('Las contraseñas no coinciden')
      return
    }
    if (form.nuevaPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }
    setLoading(true)
    setError('')
    try {
      await cambiarPassword(form)
      setStep('done')
      setForm({ codigo: '', nuevaPassword: '', confirmarPassword: '' })
    } catch (e) {
      setError(e.response?.data?.message || 'Código incorrecto o expirado')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setStep('idle')
    setError('')
    setForm({ codigo: '', nuevaPassword: '', confirmarPassword: '' })
  }

  /* Estado: idle */
  if (step === 'idle') return (
    <button className="perfil__btn perfil__btn--secondary" onClick={() => setStep('confirm-send')}>
      <KeyRound size={15} /> Cambiar contraseña
    </button>
  )

  /* Estado: éxito */
  if (step === 'done') return (
    <div className="perfil__pass-success">
      <CheckCircle2 size={18} />
      <span>Contraseña actualizada correctamente</span>
    </div>
  )

  /* Estados: confirm-send / enter-code */
  return (
    <div className="perfil__pass-box">
      <div className="perfil__pass-header">
        <div className="perfil__pass-title">
          <KeyRound size={15} />
          <span>Cambiar contraseña</span>
        </div>
        <button className="perfil__icon-btn" onClick={handleReset} title="Cancelar">
          <X size={15} />
        </button>
      </div>

      {/* Paso 1: confirmar envío */}
      {step === 'confirm-send' && (
        <>
          <p className="perfil__pass-hint">
            <Clock size={13} />
            Enviaremos un código de 6 dígitos a tu correo. Válido por 10 minutos.
          </p>
          {error && <Alert type="error">{error}</Alert>}
          <button
            className="perfil__btn perfil__btn--primary"
            onClick={handleSolicitarCodigo}
            disabled={loading}
          >
            <Send size={14} />
            {loading ? 'Enviando...' : 'Enviar código al correo'}
          </button>
        </>
      )}

      {/* Paso 2: ingresar código + nueva password */}
      {step === 'enter-code' && (
        <>
          <Alert type="success">
            Código enviado. Revisa tu bandeja de entrada.
          </Alert>

          <div className="perfil__pass-fields">
            <label className="perfil__field">
              <span className="perfil__field-label">
                <KeyRound size={13} /> Código de verificación
              </span>
              <input
                className="perfil__field-input perfil__field-input--code"
                placeholder="000000"
                maxLength={6}
                value={form.codigo}
                onChange={setField('codigo')}
                autoComplete="one-time-code"
              />
            </label>

            <label className="perfil__field">
              <span className="perfil__field-label">
                <KeyRound size={13} /> Nueva contraseña
              </span>
              <div className="perfil__pass-wrapper">
                <input
                  className="perfil__field-input"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Mínimo 6 caracteres"
                  value={form.nuevaPassword}
                  onChange={setField('nuevaPassword')}
                />
                <button
                  className="perfil__eye"
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </label>

            <label className="perfil__field">
              <span className="perfil__field-label">
                <Check size={13} /> Confirmar contraseña
              </span>
              <input
                className="perfil__field-input"
                type="password"
                placeholder="Repite la contraseña"
                value={form.confirmarPassword}
                onChange={setField('confirmarPassword')}
              />
            </label>
          </div>

          {error && <Alert type="error">{error}</Alert>}

          <div className="perfil__pass-actions">
            <button
              className="perfil__btn perfil__btn--ghost"
              onClick={() => { setStep('confirm-send'); setError('') }}
              disabled={loading}
            >
              Reenviar código
            </button>
            <button
              className="perfil__btn perfil__btn--primary"
              onClick={handleCambiarPassword}
              disabled={loading || !form.codigo || !form.nuevaPassword}
            >
              <Check size={14} />
              {loading ? 'Guardando...' : 'Confirmar cambio'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────
   Componente base compartido por los 3 roles
───────────────────────────────────────────── */
const PerfilBase = ({ title, avatarClass, badgeClass, badgeLabel, viewFields, editFields }) => {
  const { user: ctxUser }  = useAuthContext()
  const { handleLogout }   = useAuth()

  // Copia local: permite actualizar la UI sin recargar la página
  const [user, setUser]     = useState(ctxUser)
  const [editing, setEditing] = useState(false)
  const [form, setForm]     = useState({})
  const [loading, setLoading] = useState(false)
  const [saveOk, setSaveOk] = useState(false)
  const [error, setError]   = useState('')

  const openEdit = () => {
    setForm({
      nombre:  user?.nombre  ?? '',
      carrera: user?.carrera ?? '',
      ciclo:   user?.ciclo   ?? '',
      ruc:     user?.ruc     ?? '',
      sector:  user?.sector  ?? '',
    })
    setEditing(true)
    setSaveOk(false)
    setError('')
  }

  const handleChange = (e) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSave = async () => {
    if (!form.nombre?.trim()) {
      setError('El nombre es obligatorio')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await updatePerfil(user.id, form)
      const updated = res.data.data           // UsuarioDTO del backend
      setUser(prev => ({ ...prev, ...updated }))
      setEditing(false)
      setSaveOk(true)
      setTimeout(() => setSaveOk(false), 4000)
    } catch (e) {
      setError(e.response?.data?.message || 'Error al guardar los cambios')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => { setEditing(false); setError('') }

  return (
    <MainLayout title={title}>
      <div className="perfil">

        {/* ── Tarjeta de cabecera ── */}
        <div className="perfil__card">
          <div className={`perfil__avatar ${avatarClass}`}>
            {getInitials(user?.nombre)}
          </div>
          <div className="perfil__nombre">{user?.nombre}</div>
          <span className={`perfil__badge ${badgeClass}`}>{badgeLabel}</span>
          {user?.creadoEn && (
            <div className="perfil__since">
              <Calendar size={12} />
              Miembro desde {formatDate(user.creadoEn)}
            </div>
          )}
        </div>

        {/* ── Sección: Información personal ── */}
        <div className="perfil__section">
          <div className="perfil__section-header">
            <h3 className="perfil__section-title">Información personal</h3>
            {!editing ? (
              <button className="perfil__icon-btn" onClick={openEdit} title="Editar perfil">
                <Edit2 size={14} />
              </button>
            ) : (
              <div className="perfil__action-row">
                <button
                  className="perfil__icon-btn perfil__icon-btn--cancel"
                  onClick={handleCancel}
                  title="Cancelar"
                >
                  <X size={14} />
                </button>
                <button
                  className="perfil__icon-btn perfil__icon-btn--save"
                  onClick={handleSave}
                  disabled={loading}
                  title="Guardar"
                >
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
                <EditField
                  key={name}
                  icon={icon}
                  label={label}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  disabled={disabled}
                  type={type}
                  placeholder={placeholder}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Sección: Seguridad ── */}
        <div className="perfil__section">
          <h3 className="perfil__section-title">Seguridad</h3>
          <CambiarPasswordSection />
        </div>

        {/* ── Cerrar sesión ── */}
        <button className="perfil__logout" type="button" onClick={handleLogout}>
          <LogOut size={15} /> Cerrar sesión
        </button>
      </div>
    </MainLayout>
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
      { icon: Building2, label: 'RUC',           name: 'ruc',    disabled: false, placeholder: '20123456789' },
      { icon: Briefcase, label: 'Sector',         name: 'sector', disabled: false },
    ]}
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
      { icon: UserIcon,    label: 'Nombre completo', name: 'nombre', disabled: false },
      { icon: Mail,        label: 'Correo',           name: 'email',  disabled: true  },
    ]}
  />
)