// src/features/landing/LandingPage.jsx
import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Mail, MapPin, Phone, Check, Shield,
  ChevronLeft, ChevronRight, Menu, X,
  FileText, Clock, FolderOpen, Bot
} from 'lucide-react'
import './LandingPage.css'   // ← único CSS de esta página

/* ════════════════════════════════════════
   NAVBAR  (exportado — lo usan las páginas internas)
════════════════════════════════════════ */
export const LandingNavbar = () => {
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)
  const location = useLocation()
  const isLanding = location.pathname === '/'

  useEffect(() => {
    const handler = (e) => {
      if (open && panelRef.current && !panelRef.current.contains(e.target))
        setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const sectionHref = (hash) => isLanding ? hash : `/${hash}`

  const navLinks = [
    { label: 'Características', href: sectionHref('#caracteristicas') },
    { label: 'Roles',           href: sectionHref('#roles') },
    { label: 'Cómo funciona',   href: sectionHref('#como-funciona') },
  ]

  return (
    <>
      <nav className="nav">
        <div className="nav__inner">
          <Link to="/" className="nav__brand">
            <img
              src="/src/assets/images/logo-edutrack.png"
              alt="EduTrack"
              className="nav__logo"
              onError={e => { e.target.style.display = 'none' }}
            />
            <span className="nav__name">Edu<em>Track</em></span>
          </Link>

          <div className="nav__links">
            {navLinks.map(l => (
              <a key={l.label} href={l.href} className="nav__link">{l.label}</a>
            ))}
            <Link to="/contacto" className="nav__link">Contacto</Link>
          </div>

          <div className="nav__actions">
            <Link to="/login"    className="btn btn--ghost-white">Iniciar sesión</Link>
            <Link to="/register" className="btn btn--accent">Registrarse</Link>
            <button className="nav__hamburger" aria-label="Abrir menú" onClick={() => setOpen(true)}>
              <Menu size={22} color="#fff" />
            </button>
          </div>
        </div>
      </nav>

      <div className={`nav__overlay${open ? ' nav__overlay--show' : ''}`} onClick={() => setOpen(false)} />

      <div ref={panelRef} className={`nav__panel${open ? ' nav__panel--open' : ''}`}>
        <div className="nav__panel-header">
          <span className="nav__name" style={{ color: '#fff' }}>Edu<em>Track</em></span>
          <button className="nav__panel-close" onClick={() => setOpen(false)} aria-label="Cerrar menú">
            <X size={20} color="#94a3b8" />
          </button>
        </div>
        <div className="nav__panel-links">
          {navLinks.map(l => (
            <a key={l.label} href={l.href} className="nav__panel-link" onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <Link to="/contacto" className="nav__panel-link" onClick={() => setOpen(false)}>Contacto</Link>
        </div>
        <div className="nav__panel-actions">
          <Link to="/login"    className="btn btn--ghost-white btn--full" onClick={() => setOpen(false)}>Iniciar sesión</Link>
          <Link to="/register" className="btn btn--accent btn--full"      onClick={() => setOpen(false)}>Registrarse</Link>
        </div>
      </div>
    </>
  )
}

/* ════════════════════════════════════════
   FOOTER  (exportado — lo usan las páginas internas)
════════════════════════════════════════ */
export const LandingFooter = () => (
  <footer className="footer">
    <div className="footer__inner">
      <div className="footer__grid">

        <div className="footer__brand-col">
          <div className="footer__brand">
            <img
              src="/src/assets/images/logo-edutrack.png"
              alt=""
              className="footer__logo"
              onError={e => { e.target.style.display = 'none' }}
            />
            <span className="footer__brand-name">Edu<em>Track</em></span>
          </div>
          <p className="footer__desc">
            Plataforma de gestión de prácticas preprofesionales para estudiantes,
            empresas y coordinadores académicos peruanos.
          </p>
        </div>

        <div>
          <p className="footer__col-title">Plataforma</p>
          <ul className="footer__links">
            <li><a href="/#roles">Para estudiantes</a></li>
            <li><a href="/#roles">Para empresas</a></li>
            <li><a href="/#roles">Para coordinadores</a></li>
            <li><a href="/#caracteristicas">Características</a></li>
            <li><a href="/#como-funciona">Cómo funciona</a></li>
          </ul>
        </div>

        <div>
          <p className="footer__col-title">Legal</p>
          <ul className="footer__links">
            <li><Link to="/privacidad">Política de privacidad</Link></li>
            <li><Link to="/terminos">Términos de uso</Link></li>
            <li><Link to="/privacidad#cookies">Cookies</Link></li>
          </ul>
        </div>

        <div>
          <p className="footer__col-title">Contacto</p>
          <div className="footer__contact">
            <a href="mailto:soporte@edutrack.pe" className="footer__contact-item">
              <Mail size={14} /><span>soporte@edutrack.pe</span>
            </a>
            <div className="footer__contact-item">
              <Phone size={14} /><span>+51 1 234 5678</span>
            </div>
            <div className="footer__contact-item">
              <MapPin size={14} /><span>Lima, Perú</span>
            </div>
          </div>
        </div>

      </div>
      <div className="footer__bottom">
        <p className="footer__copy">© 2026 EduTrack. Todos los derechos reservados.</p>
      </div>
    </div>
  </footer>
)

/* ════════════════════════════════════════
   HERO
════════════════════════════════════════ */
const Hero = () => (
  <section className="hero">
    <div className="hero__inner">
      <div className="hero__content">
        <h1 className="hero__title">
          Gestiona tus prácticas<br />
          <span className="hero__title-highlight">preprofesionales</span><br />
          sin papel
        </h1>
        <p className="hero__desc">
          EduTrack conecta estudiantes, empresas y coordinadores académicos
          en un solo sistema. Solicitudes, horas, documentos y evaluaciones —
          todo digital, en tiempo real.
        </p>
        <div className="hero__ctas">
          <Link to="/register" className="btn btn--accent btn--lg">Comenzar gratis</Link>
          <Link to="/login"    className="btn btn--ghost-white btn--lg">Ver demo</Link>
        </div>
        <div className="hero__trust">
          <span className="hero__trust-label">Gestión 100% digital</span>
          <span className="hero__trust-sep">·</span>
          <span className="hero__trust-label">3 roles integrados</span>
          <span className="hero__trust-sep">·</span>
          <span className="hero__trust-label">Asistente IA incluido</span>
        </div>
      </div>
      <div className="hero__visual">
        <img
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=780&q=80&auto=format&fit=crop"
          alt="Estudiantes universitarios trabajando con laptops"
          className="hero__img"
        />
      </div>
    </div>
  </section>
)

/* ════════════════════════════════════════
   BANDA DE CONFIANZA
════════════════════════════════════════ */
const TrustBand = () => (
  <section className="trust">
    <div className="trust__inner">
      <span className="trust__label">Usado por estudiantes de universidades peruanas</span>
      <div className="trust__unis">
        {['Universidad del Pacífico','UTP Lima','UCV Trujillo','PUCP','UNMSM','USIL']
          .map(u => <span key={u} className="trust__uni">{u}</span>)}
      </div>
    </div>
  </section>
)

/* ════════════════════════════════════════
   ROLES
════════════════════════════════════════ */
const roles = [
  {
    id: 'estudiante', title: 'Estudiante',
    img: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=480&q=80&auto=format&fit=crop',
    alt: 'Estudiante universitaria tomando apuntes',
    items: ['Envía y sigue el estado de tus solicitudes','Registra y visualiza tus horas de práctica','Sube y gestiona tus documentos','Accede al asistente IA EduBot'],
  },
  {
    id: 'empresa', title: 'Empresa',
    img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=480&q=80&auto=format&fit=crop',
    alt: 'Profesional en empresa supervisando',
    items: ['Revisa y aprueba solicitudes de practicantes','Supervisa las horas registradas','Evalúa el desempeño de cada practicante','Recibe notificaciones en tiempo real'],
  },
  {
    id: 'coordinador', title: 'Coordinador',
    img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=480&q=80&auto=format&fit=crop',
    alt: 'Coordinador académico en oficina',
    items: ['Administra convenios y fechas de vencimiento','Genera reportes de avance por estudiante','Supervisa todas las solicitudes del sistema','Gestiona usuarios y accesos'],
  },
]

const Roles = () => (
  <section className="roles" id="roles">
    <div className="section-inner">
      <div className="section-header">
        <h2 className="section-title">Una plataforma, tres flujos</h2>
        <p className="section-sub">Cada rol tiene su propio espacio de trabajo adaptado a lo que realmente necesita.</p>
      </div>
      <div className="roles__grid">
        {roles.map(r => (
          <div key={r.id} className="role-card">
            <div className="role-card__img-wrap">
              <img src={r.img} alt={r.alt} className="role-card__img" />
            </div>
            <div className="role-card__body">
              <h3 className="role-card__title">{r.title}</h3>
              <ul className="role-card__list">
                {r.items.map(item => (
                  <li key={item}><Check size={13} strokeWidth={2.5} /><span>{item}</span></li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
)

/* ════════════════════════════════════════
   CARACTERÍSTICAS
════════════════════════════════════════ */
const smallFeatures = [
  { Icon: Clock,      title: 'Registro de horas',             desc: 'Registra horas con validación automática y visualización de progreso acumulado.' },
  { Icon: FolderOpen, title: 'Documentos en la nube',         desc: 'Cartas, informes y certificados almacenados de forma segura y accesibles en todo momento.' },
  { Icon: FileText,   title: 'Evaluaciones digitales',        desc: 'Las empresas evalúan practicantes directamente en la plataforma, sin formularios externos.' },
  { Icon: Bot,        title: 'Notificaciones en tiempo real', desc: 'Alertas de cambios de estado, vencimientos de convenios y mensajes del coordinador.' },
]

const Features = () => (
  <section className="features" id="caracteristicas">
    <div className="section-inner">
      <h2 className="section-title features__title">Todo lo que necesitas<br />en un solo lugar</h2>
      <div className="features__grid">
        <div className="feat-big">
          <img
            src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=680&q=80&auto=format&fit=crop"
            alt="Dashboard de gestión de solicitudes"
            className="feat-big__img"
          />
          <div className="feat-big__body">
            <FileText size={18} className="feat-big__icon" />
            <h3 className="feat-big__title">Solicitudes digitales</h3>
            <p className="feat-big__desc">Crea y gestiona solicitudes de práctica sin formularios en papel. Seguimiento en tiempo real desde la solicitud hasta la aprobación final.</p>
          </div>
        </div>
        <div className="feat-list">
          {smallFeatures.map(({ Icon, title, desc }) => (
            <div key={title} className="feat-item">
              <div className="feat-item__icon"><Icon size={16} /></div>
              <div>
                <h3 className="feat-item__title">{title}</h3>
                <p className="feat-item__desc">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
)

/* ════════════════════════════════════════
   CÓMO FUNCIONA
════════════════════════════════════════ */
const steps = [
  { n: 1, title: 'Regístrate',             desc: 'Crea tu cuenta como estudiante, empresa o coordinador en menos de 2 minutos.' },
  { n: 2, title: 'Completa tu perfil',     desc: 'Agrega tu carrera, ciclo y datos de contacto para personalizar tu experiencia.' },
  { n: 3, title: 'Gestiona tus prácticas', desc: 'Envía solicitudes, registra horas y sigue todo el proceso desde tu dashboard.' },
]

const HowItWorks = () => (
  <section className="how" id="como-funciona">
    <div className="section-inner">
      <div className="section-header">
        <h2 className="section-title">Empieza en tres pasos</h2>
      </div>
      <div className="how__timeline">
        <div className="how__line" aria-hidden="true" />
        {steps.map(({ n, title, desc }) => (
          <div key={n} className="how__step">
            <div className="how__step-circle">{n}</div>
            <h3 className="how__step-title">{title}</h3>
            <p className="how__step-desc">{desc}</p>
          </div>
        ))}
      </div>
      <div className="how__cta">
        <Link to="/register" className="btn btn--accent btn--lg">Empieza hoy</Link>
      </div>
    </div>
  </section>
)

/* ════════════════════════════════════════
   CARRUSEL
════════════════════════════════════════ */
const testimonios = [
  { initials: 'AL', name: 'Ana Lucía Ríos',    career: 'Ing. de Sistemas · 8.° ciclo',    text: 'Antes perdía horas rastreando correos con la empresa y el coordinador. Con EduTrack todo está en un solo lugar y puedo ver el estado de mi solicitud en tiempo real.' },
  { initials: 'MC', name: 'Marco Castillo',    career: 'Coordinador académico · UTP',     text: 'Los reportes de avance por estudiante me ahorran al menos dos horas a la semana. Ya no tengo que cruzar hojas de cálculo para saber quién ha completado sus horas.' },
  { initials: 'KV', name: 'Karina Villanueva', career: 'RRHH · Soluciones Digitales SAC', text: 'Recibimos solicitudes de varias universidades y EduTrack nos permite centralizar todo sin correos perdidos. La evaluación del practicante al final del convenio es muy práctica.' },
]

const Carousel = () => {
  const [current, setCurrent] = useState(0)
  const total = testimonios.length
  const prev = () => setCurrent(i => (i - 1 + total) % total)
  const next = () => setCurrent(i => (i + 1) % total)

  return (
    <section className="carousel-section">
      <div className="section-inner">
        <div className="section-header">
          <h2 className="section-title carousel-title">Lo que dicen nuestros usuarios</h2>
        </div>
        <div className="carousel">
          <button className="carousel__arrow" onClick={prev} aria-label="Anterior"><ChevronLeft size={20} /></button>
          <div className="carousel__track-wrap">
            <div className="carousel__track" style={{ transform: `translateX(-${current * 100}%)` }}>
              {testimonios.map((t, i) => (
                <div key={i} className="carousel__slide">
                  <div className="carousel__card">
                    <div className="carousel__avatar">{t.initials}</div>
                    <blockquote className="carousel__quote">"{t.text}"</blockquote>
                    <div className="carousel__author">
                      <strong>{t.name}</strong>
                      <span>{t.career}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button className="carousel__arrow" onClick={next} aria-label="Siguiente"><ChevronRight size={20} /></button>
        </div>
        <div className="carousel__dots">
          {testimonios.map((_, i) => (
            <button key={i} className={`carousel__dot${i === current ? ' carousel__dot--active' : ''}`} onClick={() => setCurrent(i)} aria-label={`Testimonio ${i + 1}`} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ════════════════════════════════════════
   EDUBOT
════════════════════════════════════════ */
const EduBot = () => (
  <section className="edubot">
    <div className="section-inner">
      <div className="edubot__grid">
        <div className="edubot__img-wrap">
          <img
            src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=640&q=80&auto=format&fit=crop"
            alt="Estudiante usando EduBot en su laptop"
            className="edubot__img"
          />
        </div>
        <div className="edubot__content">
          <span className="edubot__badge"><Shield size={12} /> Solo para estudiantes</span>
          <h2 className="edubot__title">EduBot, tu asistente de prácticas</h2>
          <p className="edubot__desc">EduBot usa inteligencia artificial para responder tus preguntas, consultar el estado de tus solicitudes y registrar horas, todo desde una conversación natural.</p>
          <ul className="edubot__caps">
            {[
              { Icon: FileText,  text: 'Consulta el estado de tus solicitudes' },
              { Icon: Clock,     text: 'Revisa tus horas acumuladas' },
              { Icon: FolderOpen,text: 'Accede a tus documentos' },
              { Icon: Bot,       text: 'Registra horas por conversación' },
            ].map(({ Icon, text }) => (
              <li key={text}><Icon size={15} strokeWidth={1.75} /><span>{text}</span></li>
            ))}
          </ul>
          <Link to="/register" className="btn btn--primary btn--lg edubot__cta">Acceder a EduBot</Link>
        </div>
      </div>
    </div>
  </section>
)

/* ════════════════════════════════════════
   LANDING PAGE
════════════════════════════════════════ */
const LandingPage = () => (
  <div className="landing">
    <LandingNavbar />
    <main>
      <Hero />
      <TrustBand />
      <Roles />
      <Features />
      <HowItWorks />
      <Carousel />
      <EduBot />
    </main>
    <LandingFooter />
  </div>
)

export default LandingPage