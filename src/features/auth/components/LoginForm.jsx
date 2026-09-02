// src/features/auth/components/LoginForm.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import '../../../assets/styles/auth.css'

// ── Importa tu logo e imagen aquí ──
// import logoSrc    from '../../../assets/images/logo-edutrack.png'
// import panelImage from '../../../assets/images/auth-panel.png'

const LoginForm = () => {
  const { handleLogin, errors, loading } = useAuth()
  const [form, setForm]         = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)

  const onChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const onSubmit = (e) => { e.preventDefault(); handleLogin(form) }

  return (
    <div className="auth">

      {/* ── Panel izquierdo: imagen + logo ── */}
      <div className="auth__panel">
        {/*
          Reemplaza el src con tu imagen real:
          <img src={panelImage} alt="" className="auth__panel-image" />
        */}
        <img
          src="/src/assets/images/auth-panel.png"
          alt=""
          className="auth__panel-image"
          aria-hidden="true"
        />
        <div className="auth__panel-overlay" />

        {/* Logo encima de la imagen */}
        <div className="auth__panel-logo">
          {/*
            Reemplaza el src con tu logo real:
            <img src={logoSrc} alt="EduTrack" />
          */}
          <img
            src="/src/assets/images/logo-edutrack.png"
            alt="EduTrack"
          />
        </div>

        {/* Tagline en la parte inferior */}
        <div className="auth__panel-tagline">
          <p className="auth__panel-tagline-title">
            Gestiona tus prácticas<br />preprofesionales
          </p>
          <p className="auth__panel-tagline-sub">
            Plataforma integral para estudiantes, empresas y coordinadores de la UTP.
          </p>
        </div>
      </div>

      {/* ── Panel derecho: formulario ── */}
      <div className="auth__form-wrap">

        {/* Logo visible solo en móvil */}
        <div className="auth__mobile-logo">
          <img
            src="/src/assets/images/logo-edutrack.png"
            alt="EduTrack"
          />
        </div>

        <div className="auth__form-inner">

          <h1 className="auth__heading">Iniciar sesión</h1>
          <p className="auth__sub">Ingresa tus datos para continuar</p>

          {errors.general && (
            <div className="auth__error">{errors.general}</div>
          )}

          <form className="auth__form" onSubmit={onSubmit} noValidate>

            {/* Email */}
            <div className="auth__field">
              <label className="auth__label" htmlFor="login-email">
                Correo electrónico
              </label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Mail size={15} /></span>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={onChange}
                  placeholder="correo@ejemplo.com"
                  autoComplete="email"
                  className={`auth__input has-icon-left${errors.email ? ' error' : ''}`}
                />
              </div>
              {errors.email && (
                <span className="auth__input-error">{errors.email}</span>
              )}
            </div>

            {/* Contraseña */}
            <div className="auth__field">
              <label className="auth__label" htmlFor="login-password">
                Contraseña
              </label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Lock size={15} /></span>
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={onChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`auth__input has-icon-left has-icon-right${errors.password ? ' error' : ''}`}
                />
                <button
                  type="button"
                  className="auth__input-eye"
                  onClick={() => setShowPass(s => !s)}
                  aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && (
                <span className="auth__input-error">{errors.password}</span>
              )}
            </div>

            {/* Enlace restablecer contraseña (al estilo UTP Class) */}
            <div className="auth__forgot">
              <Link to="/recuperar-password">Restablecer contraseña</Link>
            </div>

            <button type="submit" disabled={loading} className="auth__submit">
              {loading ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>

          <p className="auth__footer">
            ¿No tienes cuenta?{' '}
            <Link to="/register">Regístrate aquí</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginForm