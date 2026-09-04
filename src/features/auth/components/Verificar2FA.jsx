// src/features/auth/components/Verificar2FA.jsx
import { useState, useEffect } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { CheckCircle2, AlertCircle, KeyRound, Clock, ShieldCheck } from 'lucide-react'
import { verificar2FA } from '../../../api/authApi'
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

const Verificar2FA = () => {
  const { state }  = useLocation()
  const navigate   = useNavigate()
  const { login }  = useAuthContext()
  const email      = state?.email || ''

  const [codigo,  setCodigo]  = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  // Si llegan aquí sin email → redirigir a login
  useEffect(() => {
    if (!email) navigate('/login')
  }, [email, navigate])

  const handleVerificar = async (e) => {
    e.preventDefault()
    if (codigo.length !== 6) { setError('El código debe tener 6 dígitos'); return }
    setLoading(true); setError('')
    try {
      const res = await verificar2FA({ email, codigo })
      const { token, user } = res.data.data
      login(token, user)
      if (user.rol === 'ESTUDIANTE')  navigate('/estudiante/dashboard')
      if (user.rol === 'EMPRESA')     navigate('/empresa/dashboard')
      if (user.rol === 'COORDINADOR') navigate('/coordinador/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Código incorrecto o expirado')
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

          <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'8px' }}>
            <ShieldCheck size={20} color="#1a56db" />
            <h1 className="auth__heading" style={{ margin: 0 }}>Verificación en 2 pasos</h1>
          </div>
          <p className="auth__sub">
            Enviamos un código de seguridad a <strong>{email}</strong>. Válido por 10 minutos.
          </p>

          <Alert type="success">Código enviado. Revisa tu bandeja de entrada.</Alert>
          {error && <Alert type="error">{error}</Alert>}

          <form className="auth__form" onSubmit={handleVerificar} noValidate>
            <div className="auth__field">
              <label className="auth__label" htmlFor="codigo-2fa">
                Código de seguridad
              </label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><KeyRound size={15} /></span>
                <input
                  id="codigo-2fa"
                  className="auth__input has-icon-left auth__input--code"
                  placeholder="000000"
                  maxLength={6}
                  inputMode="numeric"
                  value={codigo}
                  onChange={e => setCodigo(e.target.value.replace(/\D/g, ''))}
                  autoComplete="one-time-code"
                  autoFocus
                />
              </div>
            </div>

            <button type="submit" disabled={loading || codigo.length !== 6} className="auth__submit">
              <ShieldCheck size={15} />
              {loading ? 'Verificando...' : 'Confirmar acceso'}
            </button>
          </form>

          <p className="auth__footer">
            <Link to="/login">Volver al inicio de sesión</Link>
          </p>

        </div>
      </div>
    </div>
  )
}

export default Verificar2FA