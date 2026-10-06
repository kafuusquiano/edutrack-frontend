// src/features/auth/components/RecuperarPassword.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Mail, KeyRound, Eye, EyeOff, Check, Send,
  CheckCircle2, AlertCircle, Clock, ArrowLeft,
} from 'lucide-react'
import { solicitarRecuperacion, confirmarRecuperacion } from '../../../api/authApi'
import { passwordSegura } from '../../../utils/politicaPassword'
import RequisitosPassword from '../../../components/common/RequisitosPassword/RequisitosPassword'
import '../../../assets/styles/auth.css'

import logoSrc    from '../../../assets/images/logo-edutrack.png'
import panelImage from '../../../assets/images/auth-panel.png'

const Alert = ({ type, children }) => (
  <div className={`auth__alert auth__alert--${type}`}>
    {type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
    <span>{children}</span>
  </div>
)

const Steps = ({ current }) => {
  const steps = ['Correo', 'Código', 'Listo']
  return (
    <div className="auth__steps">
      {steps.map((label, i) => {
        const idx   = i + 1
        const active = current === idx
        const done   = current > idx
        return (
          <div key={label} style={{ display:'flex', alignItems:'center', flex: i < steps.length-1 ? 1 : 'none' }}>
            <div className={`auth__step${active?' auth__step--active':''}${done?' auth__step--done':''}`}>
              <span className="auth__step-num">
                {done ? <Check size={11} /> : idx}
              </span>
              <span>{label}</span>
            </div>
            {i < steps.length - 1 && <div className="auth__step-line" />}
          </div>
        )
      })}
    </div>
  )
}

const RecuperarPassword = () => {
  const navigate = useNavigate()
  const [step,     setStep]     = useState(1)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [showPass, setShowPass] = useState(false)
  const [email,    setEmail]    = useState('')
  const [form,     setForm]     = useState({
    codigo: '', nuevaPassword: '', confirmarPassword: '',
  })

  const setField = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  const handleSolicitarCodigo = async (e) => {
    e.preventDefault()
    if (!email.trim()) { setError('Ingresa tu correo'); return }
    setLoading(true); setError('')
    try {
      await solicitarRecuperacion({ email })
      setStep(2)
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo enviar el código. Inténtalo de nuevo.')
    } finally { setLoading(false) }
  }

  const handleConfirmar = async (e) => {
    e.preventDefault()
    if (form.nuevaPassword !== form.confirmarPassword) {
      setError('Las contraseñas no coinciden'); return
    }
    if (!passwordSegura(form.nuevaPassword)) {
      setError('La contraseña no cumple todos los requisitos'); return
    }
    setLoading(true); setError('')
    try {
      await confirmarRecuperacion({ email, ...form })
      setStep(3)
    } catch (err) {
      setError(err.response?.data?.message || 'Código incorrecto o expirado')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth">

      {/* ── Panel izquierdo: SOLO la imagen, limpia ── */}
      <div className="auth__panel">
        <img
          src={panelImage}
          alt=""
          className="auth__panel-image"
          aria-hidden="true"
        />
      </div>

      {/* ── Panel derecho: logo arriba + formulario ── */}
      <div className="auth__form-wrap">
        <div className="auth__form-inner">

          {/* Logo + tagline */}
          <div className="auth__brand">
            <img src={logoSrc} alt="EduTrack" className="auth__brand-logo" />
            <p className="auth__brand-title">La plataforma de prácticas </p>
            <p className="auth__brand-sub">Cercana, dinámica y flexible</p>
          </div>

          <div className="auth__brand-divider" />

          {/* ── Paso 1: email ── */}
          {step === 1 && (<>
            <Link to="/login" className="auth__back">
              <ArrowLeft size={14} /> Volver al inicio de sesión
            </Link>
            <Steps current={1} />
            <h1 className="auth__heading">Recuperar contraseña</h1>
            <p className="auth__sub">
              Ingresa el correo asociado a tu cuenta y te enviaremos un código.
            </p>
            {error && <Alert type="error">{error}</Alert>}
            <form className="auth__form" onSubmit={handleSolicitarCodigo} noValidate>
              <div className="auth__field">
                <label className="auth__label" htmlFor="rec-email">Correo electrónico</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><Mail size={15} /></span>
                  <input
                    id="rec-email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    autoComplete="email"
                    className="auth__input has-icon-left"
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="auth__submit">
                <Send size={15} />
                {loading ? 'Enviando...' : 'Enviar código'}
              </button>
            </form>
          </>)}

          {/* ── Paso 2: código + nueva contraseña ── */}
          {step === 2 && (<>
            <Steps current={2} />
            <h1 className="auth__heading">Ingresa el código</h1>
            <p className="auth__sub">
              Si <strong>{email}</strong> tiene una cuenta en EduTrack, te enviamos un código de 6 dígitos.
              Es válido por 10 minutos.
            </p>
            <Alert type="success">Revisa tu bandeja de entrada y la carpeta de spam.</Alert>
            {error && <Alert type="error">{error}</Alert>}
            <form className="auth__form" onSubmit={handleConfirmar} noValidate>
              <div className="auth__field">
                <label className="auth__label" htmlFor="rec-codigo">Código de verificación</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><KeyRound size={15} /></span>
                  <input
                    id="rec-codigo"
                    className="auth__input has-icon-left auth__input--code"
                    placeholder="000000"
                    maxLength={6}
                    value={form.codigo}
                    onChange={setField('codigo')}
                    autoComplete="one-time-code"
                    inputMode="numeric"
                  />
                </div>
              </div>
              <div className="auth__field">
                <label className="auth__label" htmlFor="rec-nueva">Nueva contraseña</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><KeyRound size={15} /></span>
                  <input
                    id="rec-nueva"
                    type={showPass ? 'text' : 'password'}
                    className="auth__input has-icon-left has-icon-right"
                    placeholder="Crea una contraseña segura"
                    value={form.nuevaPassword}
                    onChange={setField('nuevaPassword')}
                    autoComplete="new-password"
                    aria-describedby="rec-requisitos"
                    maxLength={64}
                  />
                  <button
                    type="button"
                    className="auth__input-eye"
                    onClick={() => setShowPass(v => !v)}
                    aria-label={showPass ? 'Ocultar' : 'Mostrar'}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <RequisitosPassword password={form.nuevaPassword} id="rec-requisitos" />
              </div>
              <div className="auth__field">
                <label className="auth__label" htmlFor="rec-confirmar">Confirmar contraseña</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><Check size={15} /></span>
                  <input
                    id="rec-confirmar"
                    type="password"
                    className="auth__input has-icon-left"
                    placeholder="Repite la contraseña"
                    value={form.confirmarPassword}
                    onChange={setField('confirmarPassword')}
                    autoComplete="new-password"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || !form.codigo || !passwordSegura(form.nuevaPassword)}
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
                onClick={() => { setStep(1); setError('') }}
              >
                <Clock size={13} /> Reenviar código
              </button>
            </p>
          </>)}

          {/* ── Paso 3: éxito ── */}
          {step === 3 && (<>
            <Steps current={3} />
            <div className="auth__success">
              <CheckCircle2 size={52} className="auth__success-icon" />
              <div>
                <h1 className="auth__heading">¡Contraseña restablecida!</h1>
                <p className="auth__sub" style={{ marginTop:'8px' }}>
                  Tu contraseña fue actualizada. Ya puedes iniciar sesión.
                </p>
              </div>
              <button className="auth__submit" onClick={() => navigate('/login')}>
                Ir al inicio de sesión
              </button>
            </div>
          </>)}

        </div>
      </div>
    </div>
  )
}

export default RecuperarPassword