// src/features/auth/components/RegisterForm.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, Building2, ChevronDown } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../../../utils/constants'
import '../../../assets/styles/auth.css'

// ── Importa tu logo e imagen aquí ──
// import logoSrc    from '../../../assets/images/logo-edutrack.png'
// import panelImage from '../../../assets/images/auth-panel.png'

const CARRERAS = [
  'Ingeniería de Sistemas',
  'Ingeniería Industrial',
  'Administración de Empresas',
  'Contabilidad',
  'Derecho',
  'Psicología',
  'Enfermería',
  'Arquitectura',
]

const SECTORES = [
  'Tecnología', 'Salud', 'Educación', 'Finanzas',
  'Manufactura', 'Comercio', 'Construcción', 'Servicios',
]

const RegisterForm = () => {
  const { handleRegister, errors, loading } = useAuth()
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({
    nombre: '', email: '', password: '', rol: '',
    carrera: '', ciclo: '', ruc: '', sector: '',
  })

  const onChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const onSubmit = (e) => { e.preventDefault(); handleRegister(form) }

  const isEstudiante = form.rol === ROLES.ESTUDIANTE
  const isEmpresa    = form.rol === ROLES.EMPRESA

  return (
    <div className="auth">

      {/* ── Panel izquierdo: imagen + logo ── */}
      <div className="auth__panel">
        <img
          src="/src/assets/images/auth-panel.png"
          alt=""
          className="auth__panel-image"
          aria-hidden="true"
        />
        <div className="auth__panel-overlay" />

        <div className="auth__panel-logo">
          <img
            src="/src/assets/images/logo-edutrack.png"
            alt="EduTrack"
          />
        </div>

        <div className="auth__panel-tagline">
          <p className="auth__panel-tagline-title">
            Crea tu cuenta<br />y empieza hoy
          </p>
          <p className="auth__panel-tagline-sub">
            Estudiantes, empresas y coordinadores gestionan todo desde un solo lugar.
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

          <h1 className="auth__heading">Crear cuenta</h1>
          <p className="auth__sub">Completa los campos para registrarte</p>

          {errors.general && (
            <div className="auth__error">{errors.general}</div>
          )}

          <form className="auth__form" onSubmit={onSubmit} noValidate>

            {/* Nombre */}
            <div className="auth__field">
              <label className="auth__label" htmlFor="reg-nombre">
                Nombre completo
              </label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><User size={15} /></span>
                <input
                  id="reg-nombre"
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={onChange}
                  placeholder="Ej: Juan Pérez"
                  autoComplete="name"
                  className={`auth__input has-icon-left${errors.nombre ? ' error' : ''}`}
                />
              </div>
              {errors.nombre && (
                <span className="auth__input-error">{errors.nombre}</span>
              )}
            </div>

            {/* Email */}
            <div className="auth__field">
              <label className="auth__label" htmlFor="reg-email">
                Correo electrónico
              </label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Mail size={15} /></span>
                <input
                  id="reg-email"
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
              <label className="auth__label" htmlFor="reg-password">
                Contraseña
              </label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Lock size={15} /></span>
                <input
                  id="reg-password"
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={onChange}
                  placeholder="Mínimo 6 caracteres"
                  autoComplete="new-password"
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

            {/* Tipo de cuenta */}
            <div className="auth__field">
              <label className="auth__label" htmlFor="reg-rol">
                Tipo de cuenta
              </label>
              <div className="auth__input-wrap">
                <select
                  id="reg-rol"
                  name="rol"
                  value={form.rol}
                  onChange={onChange}
                  className={`auth__input has-icon-right${errors.rol ? ' error' : ''}`}
                >
                  <option value="">Selecciona un tipo</option>
                  <option value={ROLES.ESTUDIANTE}>Estudiante</option>
                  <option value={ROLES.EMPRESA}>Empresa</option>
                  <option value={ROLES.COORDINADOR}>Coordinador</option>
                </select>
                <span
                  className="auth__input-icon"
                  style={{ left: 'auto', right: '12px', pointerEvents: 'none' }}
                >
                  <ChevronDown size={15} />
                </span>
              </div>
              {errors.rol && (
                <span className="auth__input-error">{errors.rol}</span>
              )}
            </div>

            {/* ── Campos Estudiante ── */}
            {isEstudiante && (<>
              <div className="auth__field">
                <label className="auth__label" htmlFor="reg-carrera">
                  Carrera
                </label>
                <div className="auth__input-wrap">
                  <select
                    id="reg-carrera"
                    name="carrera"
                    value={form.carrera}
                    onChange={onChange}
                    className={`auth__input has-icon-right${errors.carrera ? ' error' : ''}`}
                  >
                    <option value="">Selecciona tu carrera</option>
                    {CARRERAS.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <span
                    className="auth__input-icon"
                    style={{ left: 'auto', right: '12px', pointerEvents: 'none' }}
                  >
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.carrera && (
                  <span className="auth__input-error">{errors.carrera}</span>
                )}
              </div>

              <div className="auth__field">
                <label className="auth__label" htmlFor="reg-ciclo">
                  Ciclo
                </label>
                <div className="auth__input-wrap">
                  <select
                    id="reg-ciclo"
                    name="ciclo"
                    value={form.ciclo}
                    onChange={onChange}
                    className={`auth__input has-icon-right${errors.ciclo ? ' error' : ''}`}
                  >
                    <option value="">Selecciona tu ciclo</option>
                    {[1,2,3,4,5,6,7,8,9,10].map(n => (
                      <option key={n} value={n}>{n}° ciclo</option>
                    ))}
                  </select>
                  <span
                    className="auth__input-icon"
                    style={{ left: 'auto', right: '12px', pointerEvents: 'none' }}
                  >
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.ciclo && (
                  <span className="auth__input-error">{errors.ciclo}</span>
                )}
              </div>
            </>)}

            {/* ── Campos Empresa ── */}
            {isEmpresa && (<>
              <div className="auth__field">
                <label className="auth__label" htmlFor="reg-ruc">
                  RUC
                </label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><Building2 size={15} /></span>
                  <input
                    id="reg-ruc"
                    type="text"
                    name="ruc"
                    value={form.ruc}
                    onChange={onChange}
                    placeholder="Ej: 20123456789"
                    maxLength={11}
                    className={`auth__input has-icon-left${errors.ruc ? ' error' : ''}`}
                  />
                </div>
                {errors.ruc && (
                  <span className="auth__input-error">{errors.ruc}</span>
                )}
              </div>

              <div className="auth__field">
                <label className="auth__label" htmlFor="reg-sector">
                  Sector
                </label>
                <div className="auth__input-wrap">
                  <select
                    id="reg-sector"
                    name="sector"
                    value={form.sector}
                    onChange={onChange}
                    className={`auth__input has-icon-right${errors.sector ? ' error' : ''}`}
                  >
                    <option value="">Selecciona el sector</option>
                    {SECTORES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <span
                    className="auth__input-icon"
                    style={{ left: 'auto', right: '12px', pointerEvents: 'none' }}
                  >
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.sector && (
                  <span className="auth__input-error">{errors.sector}</span>
                )}
              </div>
            </>)}

            <button type="submit" disabled={loading} className="auth__submit">
              {loading ? 'Registrando...' : 'Crear cuenta'}
            </button>
          </form>

          <p className="auth__footer">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default RegisterForm