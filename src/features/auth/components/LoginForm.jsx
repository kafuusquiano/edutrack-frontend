// Formulario de inicio de sesión
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import '../../../assets/styles/auth.css'

const LoginForm = () => {
  const { handleLogin, errors, loading } = useAuth()
  const [form, setForm]       = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)

  const onChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const onSubmit = (e) => { e.preventDefault(); handleLogin(form) }

  return (
    <div className="auth">

      {/* Panel izquierdo */}
      <div className="auth__panel">
        <span className="auth__panel-logo">EduTrack</span>
        <div>
          <h2 className="auth__panel-title">
            Gestiona tus prácticas<br />preprofesionales
          </h2>
          <p className="auth__panel-sub">
            Plataforma integral para estudiantes, empresas y coordinadores de la UTP.
          </p>
        </div>
        <span className="auth__panel-copy">© 2026 EduTrack · UTP</span>
      </div>

      {/* Panel derecho */}
      <div className="auth__form-wrap">
        <div className="auth__form-inner">
          <h1 className="auth__heading">Iniciar sesión</h1>
          <p className="auth__sub">Ingresa tus credenciales para continuar</p>

          {errors.general && (
            <div className="auth__error">{errors.general}</div>
          )}

          <form className="auth__form" onSubmit={onSubmit}>

            {/* Email */}
            <div className="auth__field">
              <label className="auth__label">Correo electrónico</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Mail size={15} /></span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={onChange}
                  placeholder="correo@ejemplo.com"
                  className={`auth__input has-icon-left${errors.email ? ' error' : ''}`}
                />
              </div>
              {errors.email && <span className="auth__input-error">{errors.email}</span>}
            </div>

            {/* Password */}
            <div className="auth__field">
              <label className="auth__label">Contraseña</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Lock size={15} /></span>
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={onChange}
                  placeholder="••••••••"
                  className={`auth__input has-icon-left has-icon-right${errors.password ? ' error' : ''}`}
                />
                <button
                  type="button"
                  className="auth__input-eye"
                  onClick={() => setShowPass(s => !s)}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <span className="auth__input-error">{errors.password}</span>}
            </div>

            <button type="submit" disabled={loading} className="auth__submit">
              {loading ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <p className="auth__footer">
            ¿No tienes cuenta?{' '}
            <Link to="/register">Regístrate</Link>
          </p>

          <p className="auth__footer" style={{ marginTop: '8px' }}>
            <Link to="/recuperar-password">¿Olvidaste tu contraseña?</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginForm