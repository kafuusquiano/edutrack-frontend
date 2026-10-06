// src/features/auth/components/ActivarCuenta.jsx
// Activación de una cuenta invitada (supervisor, coordinador): código del correo + contraseña nueva
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Mail, KeyRound, Eye, EyeOff, Check, AlertCircle, ArrowLeft } from 'lucide-react'
import { activarInvitacion } from '../../../api/authApi'
import { useAuthContext } from '../AuthContext'
import { rutaInicio } from '../../../utils/rutasPorRol'
import { passwordSegura } from '../../../utils/politicaPassword'
import RequisitosPassword from '../../../components/common/RequisitosPassword/RequisitosPassword'
import '../../../assets/styles/auth.css'

import logoSrc    from '../../../assets/images/logo-edutrack.png'
import panelImage from '../../../assets/images/auth-panel.png'

const ActivarCuenta = () => {
  const navigate        = useNavigate()
  const { login }       = useAuthContext()
  const [params]        = useSearchParams()
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({
    email: params.get('email') || '', codigo: '', password: '', confirmar: '',
  })

  const setField = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmar) { setError('Las contraseñas no coinciden'); return }
    if (!passwordSegura(form.password))   { setError('La contraseña no cumple todos los requisitos'); return }
    setLoading(true); setError('')
    try {
      const res = await activarInvitacion({
        email: form.email.trim(), codigo: form.codigo.trim(), password: form.password,
      })
      const { token, user } = res.data.data
      login(token, user)
      navigate(rutaInicio(user.rol))
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo activar la cuenta')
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
            <p className="auth__brand-title">La plataforma de prácticas</p>
            <p className="auth__brand-sub">Cercana, dinámica y flexible</p>
          </div>

          <div className="auth__brand-divider" />

          <Link to="/login" className="auth__back">
            <ArrowLeft size={14} /> Volver al inicio de sesión
          </Link>
          <h1 className="auth__heading">Activa tu cuenta</h1>
          <p className="auth__sub">
            Ingresa el código que recibiste en la invitación y elige tu contraseña.
          </p>

          {error && (
            <div className="auth__alert auth__alert--error">
              <AlertCircle size={14} /><span>{error}</span>
            </div>
          )}

          <form className="auth__form" onSubmit={onSubmit} noValidate>
            <div className="auth__field">
              <label className="auth__label" htmlFor="act-email">Correo electrónico</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Mail size={15} /></span>
                <input id="act-email" type="email" value={form.email} onChange={setField('email')}
                  placeholder="correo@ejemplo.com" autoComplete="email"
                  className="auth__input has-icon-left" />
              </div>
            </div>

            <div className="auth__field">
              <label className="auth__label" htmlFor="act-codigo">Código de invitación</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><KeyRound size={15} /></span>
                <input id="act-codigo" value={form.codigo} onChange={setField('codigo')}
                  placeholder="000000" maxLength={6} inputMode="numeric" autoComplete="one-time-code"
                  className="auth__input has-icon-left auth__input--code" />
              </div>
            </div>

            <div className="auth__field">
              <label className="auth__label" htmlFor="act-password">Contraseña</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><KeyRound size={15} /></span>
                <input id="act-password" type={showPass ? 'text' : 'password'}
                  value={form.password} onChange={setField('password')}
                  placeholder="Crea una contraseña segura" autoComplete="new-password"
                  aria-describedby="act-requisitos" maxLength={64}
                  className="auth__input has-icon-left has-icon-right" />
                <button type="button" className="auth__input-eye"
                  onClick={() => setShowPass(v => !v)} aria-label={showPass ? 'Ocultar' : 'Mostrar'}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <RequisitosPassword password={form.password} id="act-requisitos" />
            </div>

            <div className="auth__field">
              <label className="auth__label" htmlFor="act-confirmar">Confirmar contraseña</label>
              <div className="auth__input-wrap">
                <span className="auth__input-icon"><Check size={15} /></span>
                <input id="act-confirmar" type="password" value={form.confirmar} onChange={setField('confirmar')}
                  placeholder="Repite la contraseña" autoComplete="new-password"
                  className="auth__input has-icon-left" />
              </div>
            </div>

            <button type="submit" className="auth__submit"
              disabled={loading || !form.email || !form.codigo || !passwordSegura(form.password)}>
              <Check size={15} />
              {loading ? 'Activando...' : 'Activar cuenta'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ActivarCuenta
