// src/features/auth/components/LoginForm.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'
import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../hooks/useAuth'
import { useAuthContext } from '../AuthContext'
import { googleAuth } from '../../../api/authApi'
import { ROLES } from '../../../utils/constants'
import '../../../assets/styles/auth.css'

import logoSrc    from '../../../assets/images/logo-edutrack.png'
import panelImage from '../../../assets/images/auth-panel.png'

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
      if (user.rol === ROLES.ESTUDIANTE)  navigate('/estudiante/dashboard')
      if (user.rol === ROLES.EMPRESA)     navigate('/empresa/dashboard')
      if (user.rol === ROLES.COORDINADOR) navigate('/coordinador/dashboard')
    } catch (err) {
      setGoogleError(err.response?.data?.message || 'No se pudo iniciar sesión con Google')
    }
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

          <p className="auth__instruction">
            Ingresa tus datos para <strong>iniciar sesión.</strong>
          </p>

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
                  onClick={() => setShowPass(s => !s)}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <span className="auth__input-error">{errors.password}</span>}
            </div>

            <div className="auth__forgot">
              <Link to="/recuperar-password">Restablecer contraseña</Link>
            </div>

            <button type="submit" disabled={loading} className="auth__submit">
              {loading ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>

          <div className="auth__divider"><span>o continúa con</span></div>

          <div className="auth__google-wrap">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setGoogleError('Error al conectar con Google.')}
              width="380" text="signin_with" shape="rectangular"
              logo_alignment="left" locale="es"
            />
          </div>

          <p className="auth__footer">
            ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginForm