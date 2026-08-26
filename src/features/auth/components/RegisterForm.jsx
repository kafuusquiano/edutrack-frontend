// Formulario de registro con campos dinámicos por rol
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, Building2, ChevronDown } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../../../utils/constants'
import '../../../assets/styles/auth.css'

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

      {/* Panel izquierdo */}
      <div className="auth__panel">
        <span className="auth__panel-logo">EduTrack</span>
        <div>
          <h2 className="auth__panel-title">
            Crea tu cuenta<br />y empieza hoy
          </h2>
          <p className="auth__panel-sub">
            Estudiantes, empresas y coordinadores gestionan todo desde un solo lugar.
          </p>
        </div>
        <span className="auth__panel-copy">© 2026 EduTrack · UTP</span>
      </div>

      {/* Panel derecho */}
      <div className="auth__form-wrap">
        <div className="auth__form-inner">
          <h1 className="auth__heading">Crear cuenta</h1>
          <p className="auth__sub">Completa los campos para registrarte</p>

          {errors.general && (
            <div className="auth__error">{errors.general}</div>
          )}

          <form className="auth__form" onSubmit={onSubmit}>

            {/* Nombre */}
            <div className="auth__field">
              <label className="auth__label">Nombre completo</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><User size={15} /></span>
                <input
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={onChange}
                  placeholder="Ej: Juan Pérez"
                  className={`auth__input has-icon-left${errors.nombre ? ' error' : ''}`}
                />
              </div>
              {errors.nombre && <span className="auth__input-error">{errors.nombre}</span>}
            </div>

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
                  placeholder="Mínimo 6 caracteres"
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

            {/* Rol */}
            <div className="auth__field">
              <label className="auth__label">Tipo de cuenta</label>
              <div className="auth__input-wrap">
                <select
                  name="rol"
                  value={form.rol}
                  onChange={onChange}
                  className={`auth__input has-icon-right${errors.rol ? ' error' : ''}`}
                >
                  <option value="">Selecciona un rol</option>
                  <option value={ROLES.ESTUDIANTE}>Estudiante</option>
                  <option value={ROLES.EMPRESA}>Empresa</option>
                  <option value={ROLES.COORDINADOR}>Coordinador</option>
                </select>
                <span className="auth__input-icon" style={{left:'auto', right:'11px', pointerEvents:'none'}}>
                  <ChevronDown size={15} />
                </span>
              </div>
              {errors.rol && <span className="auth__input-error">{errors.rol}</span>}
            </div>

            {/* Campos Estudiante */}
            {isEstudiante && (<>
              <div className="auth__field">
                <label className="auth__label">Carrera</label>
                <div className="auth__input-wrap">
                  <select
                    name="carrera"
                    value={form.carrera}
                    onChange={onChange}
                    className={`auth__input has-icon-right${errors.carrera ? ' error' : ''}`}
                  >
                    <option value="">Selecciona tu carrera</option>
                    {CARRERAS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <span className="auth__input-icon" style={{left:'auto', right:'11px', pointerEvents:'none'}}>
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.carrera && <span className="auth__input-error">{errors.carrera}</span>}
              </div>

              <div className="auth__field">
                <label className="auth__label">Ciclo</label>
                <div className="auth__input-wrap">
                  <select
                    name="ciclo"
                    value={form.ciclo}
                    onChange={onChange}
                    className={`auth__input has-icon-right${errors.ciclo ? ' error' : ''}`}
                  >
                    <option value="">Selecciona tu ciclo</option>
                    {[1,2,3,4,5,6,7,8,9,10].map(n =>
                      <option key={n} value={n}>{n}° ciclo</option>
                    )}
                  </select>
                  <span className="auth__input-icon" style={{left:'auto', right:'11px', pointerEvents:'none'}}>
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.ciclo && <span className="auth__input-error">{errors.ciclo}</span>}
              </div>
            </>)}

            {/* Campos Empresa */}
            {isEmpresa && (<>
              <div className="auth__field">
                <label className="auth__label">RUC</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><Building2 size={15} /></span>
                  <input
                    type="text"
                    name="ruc"
                    value={form.ruc}
                    onChange={onChange}
                    placeholder="Ej: 20123456789"
                    maxLength={11}
                    className={`auth__input has-icon-left${errors.ruc ? ' error' : ''}`}
                  />
                </div>
                {errors.ruc && <span className="auth__input-error">{errors.ruc}</span>}
              </div>

              <div className="auth__field">
                <label className="auth__label">Sector</label>
                <div className="auth__input-wrap">
                  <select
                    name="sector"
                    value={form.sector}
                    onChange={onChange}
                    className={`auth__input has-icon-right${errors.sector ? ' error' : ''}`}
                  >
                    <option value="">Selecciona el sector</option>
                    {SECTORES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className="auth__input-icon" style={{left:'auto', right:'11px', pointerEvents:'none'}}>
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.sector && <span className="auth__input-error">{errors.sector}</span>}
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