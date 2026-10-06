// src/features/auth/components/ConfiguracionPage.jsx
import { useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import { useAuthContext } from '../AuthContext'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../../../utils/constants'
import { toggle2FA, solicitarCodigoPassword, cambiarPassword } from '../../../api/usuarioApi'
import SeccionAsistenteConfig from '../../asistente/components/SeccionAsistenteConfig'
import SeccionPrivacidad from './SeccionPrivacidad'
import { passwordSegura } from '../../../utils/politicaPassword'
import RequisitosPassword from '../../../components/common/RequisitosPassword/RequisitosPassword'
import {
  ShieldCheck, ShieldOff, KeyRound, Eye, EyeOff,
  Send, Check, X, LogOut, AlertCircle, CheckCircle2, Clock
} from 'lucide-react'
import './Configuracion.css'

const Alert = ({ type, children }) => (
  <div className={`config__alert config__alert--${type}`}>
    {type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
    <span>{children}</span>
  </div>
)

/* ── Toggle 2FA ── */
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
    <div className="config__2fa">
      <div className="config__2fa-row">
        <div className="config__2fa-icon">
          {activo
            ? <ShieldCheck size={20} color="#16a34a" />
            : <ShieldOff   size={20} color="#9ca3af" />}
        </div>
        <div className="config__2fa-info">
          <p className="config__2fa-title">Verificación en 2 pasos</p>
          <p className="config__2fa-desc">
            {activo
              ? 'Activa — recibirás un código por correo al iniciar sesión'
              : 'Inactiva — solo necesitas tu contraseña para entrar'}
          </p>
        </div>
        <button
          className={`config__toggle-btn ${activo ? 'config__toggle-btn--off' : 'config__toggle-btn--on'}`}
          onClick={handleToggle}
          disabled={loading}
        >
          {loading ? '...' : activo ? 'Desactivar' : 'Activar'}
        </button>
      </div>
      {error && <Alert type="error">{error}</Alert>}
    </div>
  )
}

/* ── Cambiar contraseña ── */
const CambiarPasswordSection = () => {
  const { user, login } = useAuthContext()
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
    if (!passwordSegura(form.nuevaPassword)) { setError('La contraseña no cumple todos los requisitos'); return }
    setLoading(true); setError('')
    try {
      const res = await cambiarPassword(form)
      // El backend cierra las demás sesiones y devuelve un token nuevo para seguir conectado aquí
      const token = res.data?.data?.token
      if (token) login(token, user)
      setStep('done')
      setForm({ codigo: '', nuevaPassword: '', confirmarPassword: '' })
    } catch (e) { setError(e.response?.data?.message || 'Código incorrecto o expirado') }
    finally { setLoading(false) }
  }

  const handleReset = () => {
    setStep('idle'); setError('')
    setForm({ codigo: '', nuevaPassword: '', confirmarPassword: '' })
  }

  if (step === 'idle') return (
    <button className="config__btn config__btn--outline" onClick={() => setStep('confirm-send')}>
      <KeyRound size={15} /> Cambiar contraseña
    </button>
  )

  if (step === 'done') return (
    <div className="config__pass-success">
      <CheckCircle2 size={16} /><span>Contraseña actualizada. Cerramos tu sesión en los demás dispositivos.</span>
    </div>
  )

  return (
    <div className="config__pass-box">
      <div className="config__pass-header">
        <div className="config__pass-title"><KeyRound size={15} /><span>Cambiar contraseña</span></div>
        <button className="config__icon-btn" onClick={handleReset}><X size={15} /></button>
      </div>

      {step === 'confirm-send' && (<>
        <p className="config__hint"><Clock size={13} /> Código de 6 dígitos a tu correo. Válido 10 min.</p>
        {error && <Alert type="error">{error}</Alert>}
        <button className="config__btn config__btn--primary"
          onClick={handleSolicitarCodigo} disabled={loading}>
          <Send size={14} />{loading ? 'Enviando...' : 'Enviar código'}
        </button>
      </>)}

      {step === 'enter-code' && (<>
        <Alert type="success">Código enviado. Revisa tu correo.</Alert>
        <div className="config__fields">
          <label className="config__field">
            <span className="config__field-label">Código</span>
            <input className="config__input config__input--code"
              placeholder="000000" maxLength={6}
              value={form.codigo} onChange={setField('codigo')} autoComplete="one-time-code" />
          </label>
          <div className="config__field">
            <label className="config__field-label" htmlFor="config-nueva">Nueva contraseña</label>
            <div className="config__pass-wrap">
              <input className="config__input" id="config-nueva"
                type={showPass ? 'text' : 'password'}
                placeholder="Crea una contraseña segura" autoComplete="new-password"
                maxLength={64} aria-describedby="config-requisitos"
                value={form.nuevaPassword} onChange={setField('nuevaPassword')} />
              <button className="config__eye" type="button"
                onClick={() => setShowPass(v => !v)} tabIndex={-1}>
                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <RequisitosPassword password={form.nuevaPassword} id="config-requisitos" />
          </div>
          <label className="config__field">
            <span className="config__field-label">Confirmar contraseña</span>
            <input className="config__input" type="password"
              placeholder="Repite la contraseña"
              value={form.confirmarPassword} onChange={setField('confirmarPassword')} />
          </label>
        </div>
        {error && <Alert type="error">{error}</Alert>}
        <div className="config__pass-actions">
          <button className="config__btn config__btn--ghost"
            onClick={() => { setStep('confirm-send'); setError('') }} disabled={loading}>
            Reenviar código
          </button>
          <button className="config__btn config__btn--primary"
            onClick={handleCambiarPassword}
            disabled={loading || !form.codigo || !passwordSegura(form.nuevaPassword)}>
            <Check size={14} />{loading ? 'Guardando...' : 'Confirmar cambio'}
          </button>
        </div>
      </>)}
    </div>
  )
}

/* ── Página ── */
const ConfiguracionPage = () => {
  const { user, updateUser } = useAuthContext()
  const { handleLogout }     = useAuth()
  const esEstudiante         = user?.rol === ROLES.ESTUDIANTE

  return (
    <MainLayout title="Configuración">
      <div className="config">

        <div className={`config__grid ${!esEstudiante ? 'config__grid--single' : ''}`}>

          {/* Seguridad — visible para todos los roles */}
          <section className="config__card">
            <div className="config__card-header">
              <h2 className="config__card-title">Seguridad</h2>
            </div>
            <div className="config__card-body">
              <Toggle2FASection
                user={user}
                onToggle={(v) => updateUser({ dosFactores: v })}
              />
              <div className="config__divider" />
              <CambiarPasswordSection />
            </div>
          </section>

          {/* Privacidad (derechos ARCO) — visible para todos los roles */}
          <section className="config__card">
            <div className="config__card-header">
              <h2 className="config__card-title">Privacidad y datos</h2>
            </div>
            <div className="config__card-body">
              <SeccionPrivacidad onCuentaEliminada={handleLogout} />
            </div>
          </section>

          {/* Asistente IA — solo para estudiantes */}
          {esEstudiante && (
            <section className="config__card">
              <div className="config__card-header config__card-header--ia">
                <h2 className="config__card-title">Asistente IA</h2>
              </div>
              <div className="config__card-body">
                <SeccionAsistenteConfig embedded />
              </div>
            </section>
          )}

        </div>

      </div>
    </MainLayout>
  )
}

export default ConfiguracionPage