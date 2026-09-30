// src/features/landing/components/LandingFooter/LandingFooter.jsx
import { Link } from 'react-router-dom'
import logo from '../../../../assets/images/logo-edutrack.png'
import './LandingFooter.css'

const year = new Date().getFullYear()

const LandingFooter = () => (
  <footer className="et-footer" role="contentinfo">
    <div className="et-inner et-footer__inner">
      <div className="et-footer__grid">

        {/* Marca */}
        <div className="et-footer__brand-col">
          <Link to="/" className="et-footer__brand" aria-label="EduTrack — Inicio">
            <img src={logo} alt="" className="et-footer__logo" aria-hidden="true" />
            <span className="et-footer__brand-name">Edu<em>Track</em></span>
          </Link>
          <p className="et-footer__desc">
            Plataforma para la gestión y seguimiento de prácticas preprofesionales.
            Conecta estudiantes, empresas y coordinadores en un sistema digital centralizado.
          </p>
        </div>

        {/* Plataforma */}
        <div>
          <p className="et-footer__col-title">Plataforma</p>
          <ul className="et-footer__links">
            <li><a href="/#roles">Para estudiantes</a></li>
            <li><a href="/#roles">Para empresas</a></li>
            <li><a href="/#roles">Para coordinadores</a></li>
            <li><a href="/#funcionalidades">Funcionalidades</a></li>
            <li><a href="/#como-funciona">Cómo funciona</a></li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <p className="et-footer__col-title">Legal</p>
          <ul className="et-footer__links">
            <li><Link to="/privacidad">Política de privacidad</Link></li>
            <li><Link to="/terminos">Términos de uso</Link></li>
            <li><Link to="/privacidad#cookies">Cookies</Link></li>
          </ul>
        </div>

        {/* Contacto */}
        <div>
          <p className="et-footer__col-title">Contacto</p>
          <ul className="et-footer__links">
            <li><Link to="/contacto">Formulario de contacto</Link></li>
            {/*
              Los datos de contacto institucionales (correo, teléfono, dirección)
              deben ser proporcionados por el equipo del producto.
              Placeholders: [CORREO DE CONTACTO] · [TELÉFONO] · [DIRECCIÓN]
            */}
          </ul>
        </div>

      </div>

      <div className="et-footer__bottom">
        <p className="et-footer__copy">
          © {year} EduTrack. Todos los derechos reservados.
        </p>
      </div>
    </div>
  </footer>
)

export default LandingFooter