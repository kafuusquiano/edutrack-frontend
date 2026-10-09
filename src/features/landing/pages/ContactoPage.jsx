// src/features/landing/pages/ContactoPage.jsx
// Formulario de contacto público: guarda el mensaje en el backend y avisa al buzón de la plataforma.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { enviarMensajeContacto } from '../api/contactoApi'
import { LandingNavbar, LandingFooter } from './LandingPage'
import '../../../shared/styles/landing-tokens.css'
import './ContactoPage.css'

// website: campo trampa (honeypot), invisible para personas; los bots suelen rellenarlo
const INITIAL = { nombre: '', email: '', asunto: '', mensaje: '', aceptaPrivacidad: false, website: '' }
const ASUNTOS = [
  'Consulta general',
  'Soporte técnico',
  'Acceso a la plataforma',
  'Convenios institucionales',
  'Otro',
]

/* Validación simple */
const validate = (form) => {
  const errors = {}
  if (!form.nombre.trim())                       errors.nombre  = 'El nombre es requerido.'
  if (!form.email.trim())                        errors.email   = 'El correo es requerido.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
                                                 errors.email   = 'Ingresa un correo válido.'
  if (!form.asunto)                              errors.asunto  = 'Selecciona un asunto.'
  if (!form.mensaje.trim())                      errors.mensaje = 'El mensaje es requerido.'
  else if (form.mensaje.trim().length < 20)      errors.mensaje = 'El mensaje debe tener al menos 20 caracteres.'
  else if (form.mensaje.trim().length > 2000)    errors.mensaje = 'El mensaje no puede superar 2000 caracteres.'
  if (!form.aceptaPrivacidad)                    errors.aceptaPrivacidad = 'Debes aceptar la política de privacidad.'
  return errors
}

const ContactoPage = () => {
  const [form,    setForm]    = useState(INITIAL)
  const [errors,  setErrors]  = useState({})
  const [status,  setStatus]  = useState('idle') // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState('')

  const handleChange = (e) => {
    const { name, type, checked } = e.target
    const value = type === 'checkbox' ? checked : e.target.value
    setForm(f => ({ ...f, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const v = validate(form)
    if (Object.keys(v).length) { setErrors(v); return }

    setStatus('submitting')
    setErrorMsg('')
    try {
      await enviarMensajeContacto(form)
      setStatus('success')
      setForm(INITIAL)
    } catch (err) {
      // 429: demasiados mensajes; 400: validación del servidor; sin respuesta: servicio caído
      setErrorMsg(err.response?.data?.message
        || 'No pudimos enviar tu mensaje en este momento. Inténtalo nuevamente más tarde.')
      setStatus('error')
    }
  }

  return (
    <div className="landing-root contacto-page">
      <LandingNavbar />
      <main className="contacto-page__body">

        <header className="legal-header">
          <h1 className="legal-header__title">Contacto</h1>
          <p className="legal-header__intro">
            Completa el formulario y nos pondremos en contacto contigo.
          </p>
        </header>

        {status === 'success' && (
          <div className="contacto-feedback contacto-feedback--success" role="alert">
            <span className="contacto-feedback__icon" aria-hidden="true">✓</span>
            Tu mensaje fue recibido. Te responderemos pronto.
          </div>
        )}

        {status === 'error' && (
          <div className="contacto-feedback contacto-feedback--error" role="alert">
            <span className="contacto-feedback__icon" aria-hidden="true">!</span>
            {errorMsg}
          </div>
        )}

        {status !== 'success' && (
          <form
            className="contacto-form"
            onSubmit={handleSubmit}
            noValidate
            aria-label="Formulario de contacto"
          >
            {/* Nombre */}
            <div className="contacto-field">
              <label className="contacto-label" htmlFor="nombre">
                Nombre completo <span aria-hidden="true">*</span>
              </label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                className={`contacto-input${errors.nombre ? ' contacto-input--error' : ''}`}
                placeholder="Tu nombre completo"
                value={form.nombre}
                onChange={handleChange}
                autoComplete="name"
                aria-describedby={errors.nombre ? 'err-nombre' : undefined}
                aria-invalid={!!errors.nombre}
                disabled={status === 'submitting'}
              />
              {errors.nombre && (
                <p id="err-nombre" className="contacto-error" role="alert">{errors.nombre}</p>
              )}
            </div>

            {/* Email */}
            <div className="contacto-field">
              <label className="contacto-label" htmlFor="email">
                Correo electrónico <span aria-hidden="true">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className={`contacto-input${errors.email ? ' contacto-input--error' : ''}`}
                placeholder="tu@correo.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                aria-describedby={errors.email ? 'err-email' : undefined}
                aria-invalid={!!errors.email}
                disabled={status === 'submitting'}
              />
              {errors.email && (
                <p id="err-email" className="contacto-error" role="alert">{errors.email}</p>
              )}
            </div>

            {/* Asunto */}
            <div className="contacto-field">
              <label className="contacto-label" htmlFor="asunto">
                Asunto <span aria-hidden="true">*</span>
              </label>
              <select
                id="asunto"
                name="asunto"
                className={`contacto-select${errors.asunto ? ' contacto-input--error' : ''}`}
                value={form.asunto}
                onChange={handleChange}
                aria-describedby={errors.asunto ? 'err-asunto' : undefined}
                aria-invalid={!!errors.asunto}
                disabled={status === 'submitting'}
              >
                <option value="">Selecciona un asunto</option>
                {ASUNTOS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
              {errors.asunto && (
                <p id="err-asunto" className="contacto-error" role="alert">{errors.asunto}</p>
              )}
            </div>

            {/* Mensaje */}
            <div className="contacto-field">
              <label className="contacto-label" htmlFor="mensaje">
                Mensaje <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="mensaje"
                name="mensaje"
                className={`contacto-textarea${errors.mensaje ? ' contacto-input--error' : ''}`}
                placeholder="Describe tu consulta (mínimo 20 caracteres)"
                value={form.mensaje}
                onChange={handleChange}
                rows={5}
                aria-describedby={errors.mensaje ? 'err-mensaje' : undefined}
                aria-invalid={!!errors.mensaje}
                disabled={status === 'submitting'}
              />
              {errors.mensaje && (
                <p id="err-mensaje" className="contacto-error" role="alert">{errors.mensaje}</p>
              )}
            </div>

            {/* Campo trampa: fuera de la vista, sin foco y sin autocompletar */}
            <div className="contacto-hp" aria-hidden="true">
              <label htmlFor="website">No completes este campo</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off"
                value={form.website} onChange={handleChange} />
            </div>

            {/* Consentimiento (Ley 29733) */}
            <div className="contacto-field">
              <label className="contacto-check" htmlFor="aceptaPrivacidad">
                <input
                  id="aceptaPrivacidad"
                  name="aceptaPrivacidad"
                  type="checkbox"
                  checked={form.aceptaPrivacidad}
                  onChange={handleChange}
                  aria-describedby={errors.aceptaPrivacidad ? 'err-privacidad' : undefined}
                  aria-invalid={!!errors.aceptaPrivacidad}
                  disabled={status === 'submitting'}
                />
                <span>
                  Acepto la <Link to="/privacidad" target="_blank">política de privacidad</Link> y
                  que EduTrack use estos datos para responder mi consulta. <span aria-hidden="true">*</span>
                </span>
              </label>
              {errors.aceptaPrivacidad && (
                <p id="err-privacidad" className="contacto-error" role="alert">{errors.aceptaPrivacidad}</p>
              )}
            </div>

            <button
              type="submit"
              className="contacto-submit"
              disabled={status === 'submitting'}
              aria-busy={status === 'submitting'}
            >
              {status === 'submitting' ? 'Enviando…' : 'Enviar mensaje'}
            </button>

            <p className="contacto-required-note">
              <span aria-hidden="true">*</span> Campos obligatorios
            </p>
          </form>
        )}

      </main>
      <LandingFooter />
    </div>
  )
}

export default ContactoPage