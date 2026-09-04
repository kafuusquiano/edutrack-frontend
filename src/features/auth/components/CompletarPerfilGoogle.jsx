// src/features/auth/components/CompletarPerfilGoogle.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Building2, BookOpen, Hash, ShieldCheck } from 'lucide-react'
import { completarPerfil } from '../../../api/authApi'
import { useAuthContext } from '../AuthContext'
import { ROLES } from '../../../utils/constants'
import '../../../assets/styles/auth.css'

import logoSrc    from '../../../assets/images/logo-edutrack.png'
import panelImage from '../../../assets/images/auth-panel.png'

const CARRERAS = [
  'Ingeniería de Sistemas','Ingeniería Industrial','Administración de Empresas',
  'Contabilidad','Derecho','Psicología','Enfermería','Arquitectura',
]
const SECTORES = [
  'Tecnología','Salud','Educación','Finanzas',
  'Manufactura','Comercio','Construcción','Servicios',
]

const CompletarPerfilGoogle = () => {
  const { user, login, updateUser } = useAuthContext()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    rol: '', carrera: '', ciclo: '', ruc: '', sector: ''
  })
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)

  const onChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const isEstudiante = form.rol === ROLES.ESTUDIANTE
  const isEmpresa    = form.rol === ROLES.EMPRESA

  const validate = () => {
    const e = {}
    if (!form.rol) e.rol = 'Selecciona un tipo de cuenta'
    if (isEstudiante && !form.carrera) e.carrera = 'Selecciona tu carrera'
    if (isEstudiante && !form.ciclo)   e.ciclo   = 'Selecciona tu ciclo'
    if (isEmpresa    && !form.ruc)     e.ruc     = 'El RUC es obligatorio'
    if (isEmpresa    && !form.sector)  e.sector  = 'Selecciona el sector'
    return e
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return }
    setLoading(true)
    try {
      const res = await completarPerfil(user.id, form)
      const { token, user: updatedUser } = res.data.data
      login(token, updatedUser)
      if (updatedUser.rol === ROLES.ESTUDIANTE)  navigate('/estudiante/dashboard')
      if (updatedUser.rol === ROLES.EMPRESA)     navigate('/empresa/dashboard')
      if (updatedUser.rol === ROLES.COORDINADOR) navigate('/coordinador/dashboard')
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Error al guardar' })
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

          <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'6px' }}>
            <ShieldCheck size={20} color="#1a56db" />
            <h1 className="auth__heading" style={{ margin:0 }}>Completa tu perfil</h1>
          </div>
          <p className="auth__sub">
            Hola <strong>{user?.nombre}</strong>, solo necesitamos un dato más para comenzar.
          </p>

          {errors.general && <div className="auth__error">{errors.general}</div>}

          <form className="auth__form" onSubmit={onSubmit} noValidate>

            {/* Tipo de cuenta */}
            <div className="auth__field">
              <label className="auth__label" htmlFor="cp-rol">Tipo de cuenta</label>
              <div className="auth__input-wrap">
                <select id="cp-rol" name="rol" value={form.rol} onChange={onChange}
                  className={`auth__input has-icon-right${errors.rol ? ' error' : ''}`}>
                  <option value="">Selecciona un tipo</option>
                  <option value={ROLES.ESTUDIANTE}>Estudiante</option>
                  <option value={ROLES.EMPRESA}>Empresa</option>
                  <option value={ROLES.COORDINADOR}>Coordinador</option>
                </select>
                <span className="auth__input-icon" style={{left:'auto',right:'12px',pointerEvents:'none'}}>
                  <ChevronDown size={15} />
                </span>
              </div>
              {errors.rol && <span className="auth__input-error">{errors.rol}</span>}
            </div>

            {/* Campos Estudiante */}
            {isEstudiante && (<>
              <div className="auth__field">
                <label className="auth__label" htmlFor="cp-carrera">Carrera</label>
                <div className="auth__input-wrap">
                  <select id="cp-carrera" name="carrera" value={form.carrera} onChange={onChange}
                    className={`auth__input has-icon-right${errors.carrera ? ' error' : ''}`}>
                    <option value="">Selecciona tu carrera</option>
                    {CARRERAS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <span className="auth__input-icon" style={{left:'auto',right:'12px',pointerEvents:'none'}}>
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.carrera && <span className="auth__input-error">{errors.carrera}</span>}
              </div>
              <div className="auth__field">
                <label className="auth__label" htmlFor="cp-ciclo">Ciclo</label>
                <div className="auth__input-wrap">
                  <select id="cp-ciclo" name="ciclo" value={form.ciclo} onChange={onChange}
                    className={`auth__input has-icon-right${errors.ciclo ? ' error' : ''}`}>
                    <option value="">Selecciona tu ciclo</option>
                    {[1,2,3,4,5,6,7,8,9,10].map(n =>
                      <option key={n} value={n}>{n}° ciclo</option>)}
                  </select>
                  <span className="auth__input-icon" style={{left:'auto',right:'12px',pointerEvents:'none'}}>
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.ciclo && <span className="auth__input-error">{errors.ciclo}</span>}
              </div>
            </>)}

            {/* Campos Empresa */}
            {isEmpresa && (<>
              <div className="auth__field">
                <label className="auth__label" htmlFor="cp-ruc">RUC</label>
                <div className="auth__input-wrap">
                  <span className="auth__input-icon"><Building2 size={15} /></span>
                  <input id="cp-ruc" type="text" name="ruc" value={form.ruc} onChange={onChange}
                    placeholder="Ej: 20123456789" maxLength={11}
                    className={`auth__input has-icon-left${errors.ruc ? ' error' : ''}`} />
                </div>
                {errors.ruc && <span className="auth__input-error">{errors.ruc}</span>}
              </div>
              <div className="auth__field">
                <label className="auth__label" htmlFor="cp-sector">Sector</label>
                <div className="auth__input-wrap">
                  <select id="cp-sector" name="sector" value={form.sector} onChange={onChange}
                    className={`auth__input has-icon-right${errors.sector ? ' error' : ''}`}>
                    <option value="">Selecciona el sector</option>
                    {SECTORES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className="auth__input-icon" style={{left:'auto',right:'12px',pointerEvents:'none'}}>
                    <ChevronDown size={15} />
                  </span>
                </div>
                {errors.sector && <span className="auth__input-error">{errors.sector}</span>}
              </div>
            </>)}

            <button type="submit" disabled={loading} className="auth__submit">
              {loading ? 'Guardando...' : 'Comenzar →'}
            </button>
          </form>

        </div>
      </div>
    </div>
  )
}

export default CompletarPerfilGoogle