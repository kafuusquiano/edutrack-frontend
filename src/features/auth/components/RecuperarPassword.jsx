// src/features/auth/components/RecuperarPassword.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, KeyRound, Eye, EyeOff, Check, Send,
         CheckCircle2, AlertCircle, Clock, ArrowLeft } from 'lucide-react'
import { solicitarRecuperacion, confirmarRecuperacion } from '../../../api/authApi'
import '../../../assets/styles/auth.css'

const Alert = ({ type, children }) => (
  <div className={`auth__alert auth__alert--${type}`}>
    {type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
    <span>{children}</span>
  </div>
)

const RecuperarPassword = () => {
  const navigate = useNavigate()
  // step: 'email' | 'codigo' | 'done'
  const [step,    setStep]    = useState('email')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [showPass, setShowPass] = useState(false)
  const [email,   setEmail]   = useState('')
  const [form,    setForm]    = useState({
    codigo: '', nuevaPassword: '', confirmarPassword: ''
  })

  const setField = (key) => (e) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  // Paso 1 — solicitar código
  const handleSolicitarCodigo = async (e) => {
    e.preventDefault()
    if (!email.trim()) { setError('Ingresa tu correo'); return }
    setLoading(true); setError('')
    try {
      await solicitarRecuperacion({ email })
      setStep('codigo')
    } catch (err) {
      setError(err.response?.data?.message || 'No se encontró esa cuenta')
    } finally { setLoading(false) }
  }

  // Paso 2 — confirmar código + nueva password
  const handleConfirmar = async (e) => {
    e.preventDefault()
    if (form.nuevaPassword !== form.confirmarPassword) {
      setError('Las contraseñas no coinciden'); return
    }
    if (form.nuevaPassword.length < 6) {
      setError('Mínimo 6 caracteres'); return
    }
    setLoading(true); setError('')
    try {
      await confirmarRecuperacion({ email, ...form })
      setStep('done')
    } catch (err) {
      setError(err.response?.data?.message || 'Código incorrecto o expirado')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth">

      {/* Panel izquierdo */}
      <div className="auth__panel">
        <span className="auth__panel-logo">EduTrack</span>
        <div>
          <h2 className="auth__panel-title">
            Recupera el<br />acceso a tu cuenta
          </h2>
          <p className="auth__panel-sub">
            Te enviaremos un código de verificación a tu correo registrado.
          </p>
        </div>
        <span className="auth__panel-copy">© 2026 EduTrack · UTP</span>
      </div>

      {/* Panel derecho */}
      <div className="auth__form-wrap">
        <div className="auth__form-inner">

          {/* ── Paso 1: ingresar email ── */}
          {step === 'email' && (<>
            <Link to="/login" className="auth__back">
              <ArrowLeft size={14} /> Volver al inicio de sesión
            </Link>
            <h1 className="auth__heading">Recuperar contraseña</h1>
            <p className="auth__sub">
              Ingresa el correo asociado a tu cuenta y te enviaremos un código.
            </p>
            {error && <Alert type="error">{error}</Alert>}
            <form className="auth__form" onSubmit={handleSolicitarCodigo}>
              <div className="auth__field">
                <label className="auth__label">Correo electrónico</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><Mail size={15} /></span>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    className="auth__input has-icon-left"
                    autoComplete="email"
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="auth__submit">
                <Send size={15} />
                {loading ? 'Enviando...' : 'Enviar código'}
              </button>
            </form>
          </>)}

          {/* ── Paso 2: código + nueva password ── */}
          {step === 'codigo' && (<>
            <h1 className="auth__heading">Ingresa el código</h1>
            <p className="auth__sub">
              Enviamos un código de 6 dígitos a <strong>{email}</strong>.
              Válido por 10 minutos.
            </p>
            <Alert type="success">Código enviado. Revisa tu bandeja.</Alert>
            {error && <Alert type="error">{error}</Alert>}
            <form className="auth__form" onSubmit={handleConfirmar}>

              <div className="auth__field">
                <label className="auth__label">Código de verificación</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><KeyRound size={15} /></span>
                  <input
                    className="auth__input has-icon-left auth__input--code"
                    placeholder="000000"
                    maxLength={6}
                    value={form.codigo}
                    onChange={setField('codigo')}
                    autoComplete="one-time-code"
                  />
                </div>
              </div>

              <div className="auth__field">
                <label className="auth__label">Nueva contraseña</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><KeyRound size={15} /></span>
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="auth__input has-icon-left has-icon-right"
                    placeholder="Mínimo 6 caracteres"
                    value={form.nuevaPassword}
                    onChange={setField('nuevaPassword')}
                  />
                  <button
                    type="button"
                    className="auth__input-eye"
                    onClick={() => setShowPass(v => !v)}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="auth__field">
                <label className="auth__label">Confirmar contraseña</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><Check size={15} /></span>
                  <input
                    type="password"
                    className="auth__input has-icon-left"
                    placeholder="Repite la contraseña"
                    value={form.confirmarPassword}
                    onChange={setField('confirmarPassword')}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !form.codigo || !form.nuevaPassword}
                className="auth__submit"
              >
                <Check size={15} />
                {loading ? 'Guardando...' : 'Restablecer contraseña'}
              </button>
            </form>

            <p className="auth__footer">
              <button
                type="button"
                className="auth__link-btn"
                onClick={() => { setStep('email'); setError('') }}
              >
                <Clock size={13} /> Reenviar código
              </button>
            </p>
          </>)}

          {/* ── Paso 3: éxito ── */}
          {step === 'done' && (
            <div className="auth__success">
              <CheckCircle2 size={48} className="auth__success-icon" />
              <h1 className="auth__heading">¡Contraseña restablecida!</h1>
              <p className="auth__sub">
                Tu contraseña fue actualizada correctamente.
                Ya puedes iniciar sesión con tu nueva contraseña.
              </p>
              <button
                className="auth__submit"
                onClick={() => navigate('/login')}
              >
                Ir al inicio de sesión
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default RecuperarPassword