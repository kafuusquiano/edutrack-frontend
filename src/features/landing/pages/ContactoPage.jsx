// src/features/landing/pages/ContactoPage.jsx
// Formulario de contacto público: guarda el mensaje en el backend y avisa al buzón de la plataforma.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { enviarMensajeContacto } from '../api/contactoApi'
import { Send } from 'lucide-react'
import PaginaPublica from '../components/publico/PaginaPublica'
import { Aviso, Boton, Campo } from '../../../shared/ui'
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

  const enviando = status === 'submitting'
  return (
    <PaginaPublica titulo="Contacto">
      <header className="pub-cabecera">
        <div className="pub-contenedor">
          <p className="pub-cabecera__rotulo">Contacto</p>
          <h1 className="pub-cabecera__titulo">Escríbenos</h1>
          <p className="pub-cabecera__texto">Completa el formulario y te responderemos por correo. Si eres estudiante o empresa, tu coordinación de prácticas también puede ayudarte.</p>
        </div>
      </header>

      <div className="pub-contenedor pub-cuerpo cto">
        {status === 'success' ? (
          <Aviso tono="ok" titulo="Tu mensaje fue recibido">Te responderemos pronto al correo que indicaste.</Aviso>
        ) : (
          <form className="cto-form" onSubmit={handleSubmit} noValidate aria-label="Formulario de contacto">
            {status === 'error' && <Aviso tono="peligro">{errorMsg}</Aviso>}
            <div className="cto-fila">
              <Campo etiqueta="Nombre completo" id="nombre" name="nombre" requerido placeholder="Tu nombre completo"
                value={form.nombre} onChange={handleChange} autoComplete="name" error={errors.nombre} disabled={enviando} />
              <Campo etiqueta="Correo electrónico" id="email" name="email" type="email" requerido placeholder="tu@correo.com"
                value={form.email} onChange={handleChange} autoComplete="email" error={errors.email} disabled={enviando} />
            </div>
            <Campo como="select" etiqueta="Asunto" id="asunto" name="asunto" requerido value={form.asunto} onChange={handleChange}
              error={errors.asunto} disabled={enviando}>
              <option value="">Selecciona un asunto</option>
              {ASUNTOS.map(a => <option key={a} value={a}>{a}</option>)}
            </Campo>
            <Campo como="textarea" etiqueta="Mensaje" id="mensaje" name="mensaje" requerido rows={6} maxLength={2000}
              placeholder="Describe tu consulta" value={form.mensaje} onChange={handleChange} error={errors.mensaje}
              ayuda={`Entre 20 y 2000 caracteres · ${form.mensaje.trim().length} escritos`} disabled={enviando} />

            {/* Campo trampa: fuera de la vista, sin foco y sin autocompletar */}
            <div className="cto-trampa" aria-hidden="true">
              <label htmlFor="website">No completes este campo</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off"
                value={form.website} onChange={handleChange} />
            </div>

            {/* Consentimiento (Ley 29733) */}
            <div className="cto-consentimiento">
              <label className="cto-check" htmlFor="aceptaPrivacidad">
                <input id="aceptaPrivacidad" name="aceptaPrivacidad" type="checkbox" checked={form.aceptaPrivacidad}
                  onChange={handleChange} aria-describedby={errors.aceptaPrivacidad ? 'err-privacidad' : undefined}
                  aria-invalid={!!errors.aceptaPrivacidad} disabled={enviando} />
                <span>
                  Acepto la <Link to="/privacidad" target="_blank">política de privacidad</Link> y
                  que EduTrack use estos datos para responder mi consulta. <span aria-hidden="true" className="cto-req">*</span>
                </span>
              </label>
              {errors.aceptaPrivacidad && <p id="err-privacidad" className="cto-error">{errors.aceptaPrivacidad}</p>}
            </div>

            <div className="cto-acciones">
              <p className="cto-nota"><span aria-hidden="true">*</span> Campos obligatorios</p>
              <Boton type="submit" icono={Send} cargando={enviando}>Enviar mensaje</Boton>
            </div>
          </form>
        )}
      </div>
    </PaginaPublica>
  )
}

export default ContactoPage