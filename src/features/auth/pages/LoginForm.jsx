// src/features/auth/pages/LoginForm.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { rutaInicio } from '../../../config/rutasPorRol'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { googleAuth } from '../api/authApi'
import { ROLES } from '../../../config/constants'
import AuthLayout from '../components/AuthLayout'
import GoogleBoton from '../components/GoogleBoton'


const LoginForm = () => {
  const { handleLogin, errors, loading } = useAuth()
  const { login, updateUser }            = useAuthContext()
  const navigate                         = useNavigate()
  const [form, setForm]                  = useState({ email: '', password: '' })
  const [showPass, setShowPass]          = useState(false)
  const [googleError, setGoogleError]    = useState('')

  const onChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  const onSubmit = (e) => { e.preventDefault(); handleLogin(form) }

  const handleGoogleSuccess = async (credentialResponse) => {
    setGoogleError('')
    try {
      const res  = await googleAuth({ token: credentialResponse.credential })
      const data = res.data.data

      // Usuario nuevo sin rol → completar perfil
      if (data.perfilIncompleto) {
        login(data.token, data.user)
        navigate('/completar-perfil')
        return
      }

      const { token, user } = data
      login(token, user)
      navigate(rutaInicio(user.rol))
    } catch (err) {
      setGoogleError(err.response?.data?.message || 'No se pudo iniciar sesión con Google')
    }
  }

  return (
    <AuthLayout titulo="Iniciar sesión">

          <h1 className="auth__heading">Inicia sesión en EduTrack</h1>
          <p className="auth__instruction">Ingresa tus datos para continuar.</p>

          {(errors.general || googleError) && (
            <div className="auth__error">{errors.general || googleError}</div>
          )}

          <form className="auth__form" onSubmit={onSubmit} noValidate>
            <div className="auth__field">
              <label className="auth__label" htmlFor="login-email">Correo electrónico</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Mail size={15} /></span>
                <input id="login-email" type="email" name="email" value={form.email}
                  onChange={onChange} placeholder="correo@ejemplo.com" autoComplete="email"
                  className={`auth__input has-icon-left${errors.email ? ' error' : ''}`} />
              </div>
              {errors.email && <span className="auth__input-error">{errors.email}</span>}
            </div>

            <div className="auth__field">
              <label className="auth__label" htmlFor="login-password">Contraseña</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Lock size={15} /></span>
                <input id="login-password" type={showPass ? 'text' : 'password'}
                  name="password" value={form.password} onChange={onChange}
                  placeholder="Ingresa tu contraseña" autoComplete="current-password"
                  className={`auth__input has-icon-left has-icon-right${errors.password ? ' error' : ''}`} />
                <button type="button" className="auth__input-eye"
                  onClick={() => setShowPass(s => !s)} aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={showPass}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <span className="auth__input-error">{errors.password}</span>}
            </div>

            <div className="auth__forgot">
              <Link to="/recuperar-password">¿Olvidaste tu contraseña?</Link>
            </div>

            <button type="submit" disabled={loading} className="auth__submit">
              {loading ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>

          <div className="auth__divider"><span>o</span></div>

          <GoogleBoton onSuccess={handleGoogleSuccess} text="signin_with"
            onError={() => setGoogleError('Error al conectar con Google.')} />

          <p className="auth__footer">
            ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
          </p>
    </AuthLayout>
  )
}

export default LoginForm