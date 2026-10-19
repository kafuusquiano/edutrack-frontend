// src/features/auth/pages/Verificar2FA.jsx
import { useState, useEffect } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { rutaTrasLogin } from '../../../config/rutasPorRol'
import { CheckCircle2, AlertCircle, KeyRound, Clock, ShieldCheck } from 'lucide-react'
import { verificar2FA } from '../api/authApi'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import AuthLayout from '../components/AuthLayout'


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
      navigate(rutaTrasLogin(user.rol))
    } catch (err) {
      setError(err.response?.data?.message || 'Código incorrecto o expirado')
    } finally { setLoading(false) }
  }

  return (
    <AuthLayout titulo="Verificación en dos pasos">

          <div className="auth__titulo">
            <ShieldCheck size={22} aria-hidden="true" />
            <h1 className="auth__heading">Verificación en 2 pasos</h1>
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
    </AuthLayout>
  )
}

export default Verificar2FA