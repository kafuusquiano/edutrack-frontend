// src/features/auth/pages/RegisterForm.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { rutaInicio } from '../../../config/rutasPorRol'
import { Eye, EyeOff, Mail, Lock, User, Building2, ChevronDown, School } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { googleAuth } from '../api/authApi'
import { ROLES, CARRERAS } from '../../../config/constants'
import { passwordSegura } from '../../../shared/utils/politicaPassword'
import RequisitosPassword from '../../../shared/components/RequisitosPassword/RequisitosPassword'
import AuthLayout from '../components/AuthLayout'
import GoogleBoton from '../components/GoogleBoton'


const SECTORES = [
  'Tecnología','Salud','Educación','Finanzas',
  'Manufactura','Comercio','Construcción','Servicios',
]

const RegisterForm = () => {
  const { handleRegister, errors, loading } = useAuth()
  const { login } = useAuthContext()
  const navigate = useNavigate()
  const [showPass, setShowPass]       = useState(false)
  const [googleError, setGoogleError] = useState('')
  const [form, setForm] = useState({
    nombre:'', email:'', password:'', rol:'',
    carrera:'', ciclo:'', ruc:'', sector:'', codigoInstitucion:'',
  })

  const onChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  const onSubmit = (e) => { e.preventDefault(); handleRegister(form) }

  const passwordOk   = passwordSegura(form.password)
  const isEstudiante = form.rol === ROLES.ESTUDIANTE
  const isEmpresa    = form.rol === ROLES.EMPRESA

  // Google: registra/loguea — el backend crea el usuario si no existe
  const handleGoogleSuccess = async (credentialResponse) => {
    setGoogleError('')
    try {
      const res = await googleAuth({
        token: credentialResponse.credential,
        codigoInstitucion: form.codigoInstitucion.trim() || undefined,
      })
      const { token, user, perfilIncompleto } = res.data.data
      login(token, user)
      // Usuario nuevo de Google sin rol → elegir tipo de cuenta
      if (perfilIncompleto) { navigate('/completar-perfil'); return }
      navigate(rutaInicio(user.rol))
    } catch (err) {
      setGoogleError(err.response?.data?.message || 'No se pudo registrar con Google')
    }
  }

  return (
    <AuthLayout titulo="Crear cuenta">

          <h1 className="auth__heading">Tu práctica empieza con una cuenta.</h1>
          <p className="auth__instruction">Completa los campos para crear tu cuenta.</p>

          {(errors.general || googleError) && (
            <div className="auth__error">{errors.general || googleError}</div>
          )}

          <form className="auth__form" onSubmit={onSubmit} noValidate>

            <div className="auth__field">
              <label className="auth__label" htmlFor="reg-nombre">Nombre completo</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><User size={15} /></span>
                <input id="reg-nombre" type="text" name="nombre" value={form.nombre}
                  onChange={onChange} placeholder="Ej: Juan Pérez" autoComplete="name"
                  className={`auth__input has-icon-left${errors.nombre ? ' error' : ''}`} />
              </div>
              {errors.nombre && <span className="auth__input-error">{errors.nombre}</span>}
            </div>

            <div className="auth__field">
              <label className="auth__label" htmlFor="reg-email">Correo electrónico</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Mail size={15} /></span>
                <input id="reg-email" type="email" name="email" value={form.email}
                  onChange={onChange} placeholder="correo@ejemplo.com" autoComplete="email"
                  className={`auth__input has-icon-left${errors.email ? ' error' : ''}`} />
              </div>
              {errors.email && <span className="auth__input-error">{errors.email}</span>}
            </div>

            <div className="auth__field">
              <label className="auth__label" htmlFor="reg-password">Contraseña</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Lock size={15} /></span>
                <input id="reg-password" type={showPass ? 'text' : 'password'}
                  name="password" value={form.password} onChange={onChange}
                  placeholder="Crea una contraseña segura" autoComplete="new-password"
                  aria-describedby="reg-password-requisitos" maxLength={64}
                  className={`auth__input has-icon-left has-icon-right${errors.password ? ' error' : ''}`} />
                <button type="button" className="auth__input-eye"
                  onClick={() => setShowPass(s => !s)}
                  aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={showPass}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <RequisitosPassword password={form.password} id="reg-password-requisitos" />
              {errors.password && <span className="auth__input-error">{errors.password}</span>}
            </div>

            <div className="auth__field">
              <label className="auth__label" htmlFor="reg-rol">Tipo de cuenta</label>
              <div className="auth__input-wrap">
                <select id="reg-rol" name="rol" value={form.rol} onChange={onChange}
                  className={`auth__input has-icon-right${errors.rol ? ' error' : ''}`}>
                  <option value="">Selecciona un tipo</option>
                  <option value={ROLES.ESTUDIANTE}>Estudiante</option>
                  <option value={ROLES.EMPRESA}>Empresa</option>
                </select>
                <span className="auth__input-icon auth__input-icon--derecha" aria-hidden="true">
                  <ChevronDown size={15} />
                </span>
              </div>
              {errors.rol && <span className="auth__input-error">{errors.rol}</span>}
            </div>

            {isEstudiante && (<>
              <div className="auth__field">
                <label className="auth__label" htmlFor="reg-carrera">Carrera</label>
                <div className="auth__input-wrap">
                  <select id="reg-carrera" name="carrera" value={form.carrera} onChange={onChange}
                    className={`auth__input has-icon-right${errors.carrera ? ' error' : ''}`}>
                    <option value="">Selecciona tu carrera</option>
                    {CARRERAS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <span className="auth__input-icon auth__input-icon--derecha" aria-hidden="true">
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.carrera && <span className="auth__input-error">{errors.carrera}</span>}
              </div>

              <div className="auth__field">
                <label className="auth__label" htmlFor="reg-ciclo">Ciclo</label>
                <div className="auth__input-wrap">
                  <select id="reg-ciclo" name="ciclo" value={form.ciclo} onChange={onChange}
                    className={`auth__input has-icon-right${errors.ciclo ? ' error' : ''}`}>
                    <option value="">Selecciona tu ciclo</option>
                    {[1,2,3,4,5,6,7,8,9,10].map(n =>
                      <option key={n} value={n}>{n}° ciclo</option>)}
                  </select>
                  <span className="auth__input-icon auth__input-icon--derecha" aria-hidden="true">
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.ciclo && <span className="auth__input-error">{errors.ciclo}</span>}
              </div>
            </>)}

            {isEmpresa && (<>
              <div className="auth__field">
                <label className="auth__label" htmlFor="reg-ruc">RUC</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><Building2 size={15} /></span>
                  <input id="reg-ruc" type="text" name="ruc" value={form.ruc}
                    onChange={onChange} placeholder="Ej: 20123456789" maxLength={11}
                    className={`auth__input has-icon-left${errors.ruc ? ' error' : ''}`} />
                </div>
                {errors.ruc && <span className="auth__input-error">{errors.ruc}</span>}
              </div>

              <div className="auth__field">
                <label className="auth__label" htmlFor="reg-sector">Sector</label>
                <div className="auth__input-wrap">
                  <select id="reg-sector" name="sector" value={form.sector} onChange={onChange}
                    className={`auth__input has-icon-right${errors.sector ? ' error' : ''}`}>
                    <option value="">Selecciona el sector</option>
                    {SECTORES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className="auth__input-icon auth__input-icon--derecha" aria-hidden="true">
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.sector && <span className="auth__input-error">{errors.sector}</span>}
              </div>
            </>)}

            <div className="auth__field">
              <label className="auth__label" htmlFor="reg-institucion">
                Código de institución <span className="auth__label-opcional">(opcional)</span>
              </label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><School size={15} /></span>
                <input id="reg-institucion" type="text" name="codigoInstitucion"
                  value={form.codigoInstitucion} onChange={onChange}
                  placeholder="Te lo entrega tu institución" maxLength={50} autoComplete="off"
                  className="auth__input has-icon-left" />
              </div>
            </div>

            <button type="submit" disabled={loading || !passwordOk} className="auth__submit"
              title={passwordOk ? undefined : 'Completa los requisitos de la contraseña'}>
              {loading ? 'Registrando...' : 'Crear cuenta'}
            </button>
          </form>

          <div className="auth__divider"><span>o</span></div>

          <GoogleBoton onSuccess={handleGoogleSuccess} text="signup_with"
            onError={() => setGoogleError('Error al conectar con Google. Intenta de nuevo.')} />

          <p className="auth__footer">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
    </AuthLayout>
  )
}

export default RegisterForm