// src/features/landing/pages/ContactoPage.jsx
import { useState } from 'react'
import { Send, CheckCircle2 } from 'lucide-react'
import { LandingNavbar, LandingFooter } from '../LandingPage'
import './ContactoPage.css'

const ContactoPage = () => {
  const [form,    setForm]    = useState({ nombre: '', email: '', mensaje: '' })
  const [enviado, setEnviado] = useState(false)

  const handleChange = (e) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    // Aquí conectarías con tu API real
    setEnviado(true)
  }

  return (
    <div className="contacto-page">
      <LandingNavbar />
      <div className="contacto-page__body">
        <h1 className="contacto-page__title">Contacto</h1>
        <p className="contacto-page__subtitle">Respondemos en menos de 24 horas hábiles</p>

        {enviado ? (
          <div className="contacto-success">
            <CheckCircle2 size={18} />
            Mensaje enviado. Te responderemos pronto.
          </div>
        ) : (
          <form className="contacto-form" onSubmit={handleSubmit}>
            <div className="contacto-field">
              <label className="contacto-label" htmlFor="nombre">Nombre completo</label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                className="contacto-input"
                placeholder="Tu nombre"
                value={form.nombre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="contacto-field">
              <label className="contacto-label" htmlFor="email">Correo electrónico</label>
              <input
                id="email"
                name="email"
                type="email"
                className="contacto-input"
                placeholder="tu@correo.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="contacto-field">
              <label className="contacto-label" htmlFor="mensaje">Mensaje</label>
              <textarea
                id="mensaje"
                name="mensaje"
                className="contacto-textarea"
                placeholder="¿En qué podemos ayudarte?"
                value={form.mensaje}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="contacto-submit">
              <Send size={15} /> Enviar mensaje
            </button>
          </form>
        )}
      </div>
      <LandingFooter />
    </div>
  )
}

export default ContactoPage