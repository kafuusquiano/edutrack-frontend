// src/features/landing/pages/ContactoPage.jsx
// El formulario valida campos y muestra estados correctos.
// NO finge envío si no hay endpoint. Muestra un aviso honesto.
import { useState } from 'react'
import { LandingNavbar, LandingFooter } from '../LandingPage'
import '../landing-tokens.css'
import './ContactoPage.css'

const INITIAL = { nombre: '', email: '', asunto: '', mensaje: '' }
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
  return errors
}

const ContactoPage = () => {
  const [form,    setForm]    = useState(INITIAL)
  const [errors,  setErrors]  = useState({})
  const [status,  setStatus]  = useState('idle') // idle | submitting | success | error

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const v = validate(form)
    if (Object.keys(v).length) { setErrors(v); return }

    setStatus('submitting')

    /*
      NOTA TÉCNICA:
      No existe un endpoint /contacto en axiosInstance.
      Si el equipo lo implementa, aquí va la llamada:
        await axiosInstance.post('/contacto', form)
      Por ahora se simula el estado para no generar una confirmación falsa
      al usuario. Reemplazar este timeout con la llamada real al backend.
    */
    try {
      // TODO: conectar a endpoint real cuando esté disponible
      await new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Sin endpoint')), 100)
      )
      setStatus('success')
      setForm(INITIAL)
    } catch {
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
            El servicio de contacto no está disponible en este momento.
            Intenta nuevamente más tarde o escríbenos directamente a{' '}
            <strong>[CORREO DE CONTACTO]</strong>.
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