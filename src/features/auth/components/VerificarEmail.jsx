// src/features/auth/components/VerificarEmail.jsx
import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle2, AlertCircle, KeyRound, Clock, Send } from 'lucide-react'
import { verificarEmail, reenviarVerificacion } from '../../../api/authApi'
import { useAuthContext } from '../AuthContext'
import '../../../assets/styles/auth.css'

import logoSrc    from '../../../assets/images/logo-edutrack.png'
import panelImage from '../../../assets/images/auth-panel.png'

const Alert = ({ type, children }) => (
  <div className={`auth__alert auth__alert--${type}`}>
    {type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
    <span>{children}</span>
  </div>
)

const VerificarEmail = () => {
  const { state } = useLocation()
  const navigate  = useNavigate()
  const { login } = useAuthContext()

  const email       = state?.email       || ''
  const desdeLogin  = state?.desdeLogin  || false

  const [codigo,   setCodigo]   = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [success,  setSuccess]  = useState('')
  const [cooldown, setCooldown] = useState(0)

  // Cuenta regresiva para reenvío
  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const handleVerificar = async (e) => {
    e.preventDefault()
    if (codigo.length !== 6) { setError('El código debe tener 6 dígitos'); return }
    setLoading(true); setError('')
    try {
      const res = await verificarEmail({ email, codigo })
      const { token, user } = res.data.data
      login(token, user)
      if (user.rol === 'ESTUDIANTE')  navigate('/estudiante/dashboard')
      if (user.rol === 'EMPRESA')     navigate('/empresa/dashboard')
      if (user.rol === 'COORDINADOR') navigate('/coordinador/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Código incorrecto o expirado')
    } finally { setLoading(false) }
  }

  const handleReenviar = async () => {
    if (cooldown > 0) return
    setLoading(true); setError('')
    try {
      await reenviarVerificacion({ email })
      setSuccess('Código reenviado. Revisa tu bandeja.')
      setCooldown(60)
      setTimeout(() => setSuccess(''), 5000)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al reenviar')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth">
      <div className="auth__panel">
        <img src={panelImage} alt="" className="auth__panel-image" aria-hidden="true" />
      </div>

      <div className="auth__form-wrap">
        <div className="auth__form-inner">

          <div className="auth__brand">
            <img src={logoSrc} alt="EduTrack" className="auth__brand-logo" />
            <p className="auth__brand-title">La plataforma de prácticas UTP</p>
            <p className="auth__brand-sub">Cercana, dinámica y flexible</p>
          </div>

          <div className="auth__brand-divider" />

          <h1 className="auth__heading">Verifica tu correo</h1>
          <p className="auth__sub" style={{ marginTop: '6px' }}>
            {desdeLogin
              ? 'Tu cuenta aún no está verificada. '
              : 'Casi listo. '}
            Enviamos un código de 6 dígitos a <strong>{email}</strong>. Válido por 15 minutos.
          </p>

          {success && <Alert type="success">{success}</Alert>}
          {error   && <Alert type="error">{error}</Alert>}

          <form className="auth__form" onSubmit={handleVerificar} noValidate style={{ marginTop: '24px' }}>
            <div className="auth__field">
              <label className="auth__label" htmlFor="codigo-email">
                Código de verificación
              </label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><KeyRound size={15} /></span>
                <input
                  id="codigo-email"
                  className="auth__input has-icon-left auth__input--code"
                  placeholder="000000"
                  maxLength={6}
                  inputMode="numeric"
                  value={codigo}
                  onChange={e => setCodigo(e.target.value.replace(/\D/g, ''))}
                  autoComplete="one-time-code"
                />
              </div>
            </div>

            <button type="submit" disabled={loading || codigo.length !== 6} className="auth__submit">
              <CheckCircle2 size={15} />
              {loading ? 'Verificando...' : 'Verificar cuenta'}
            </button>
          </form>

          <p className="auth__footer">
            ¿No recibiste el código?{' '}
            <button
              type="button"
              className="auth__link-btn"
              onClick={handleReenviar}
              disabled={cooldown > 0 || loading}
            >
              <Clock size={13} />
              {cooldown > 0 ? `Reenviar en ${cooldown}s` : 'Reenviar código'}
            </button>
          </p>

        </div>
      </div>
    </div>
  )
}

export default VerificarEmail