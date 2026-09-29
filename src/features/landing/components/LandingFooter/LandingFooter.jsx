// src/features/landing/components/LandingFooter/LandingFooter.jsx
import { Link } from 'react-router-dom'
import logo from '../../../../assets/images/logo-edutrack.png'
import './LandingFooter.css'

const year = new Date().getFullYear()

const LandingFooter = () => (
  <footer className="lfooter" role="contentinfo">
    <div className="lfooter__inner">
      <div className="lfooter__grid">

        {/* Columna marca */}
        <div className="lfooter__brand-col">
          <Link to="/" className="lfooter__brand" aria-label="EduTrack — Inicio">
            <img src={logo} alt="" className="lfooter__logo" aria-hidden="true" />
            <span className="lfooter__brand-name">Edu<em>Track</em></span>
          </Link>
          <p className="lfooter__desc">
            Plataforma para la gestión y seguimiento de prácticas preprofesionales.
            Conecta estudiantes, empresas y coordinadores académicos en un sistema digital centralizado.
          </p>
        </div>

        {/* Plataforma */}
        <div>
          <p className="lfooter__col-title">Plataforma</p>
          <ul className="lfooter__links">
            <li><a href="/#roles">Para estudiantes</a></li>
            <li><a href="/#roles">Para empresas</a></li>
            <li><a href="/#roles">Para coordinadores</a></li>
            <li><a href="/#funcionalidades">Funcionalidades</a></li>
            <li><a href="/#como-funciona">Cómo funciona</a></li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <p className="lfooter__col-title">Legal</p>
          <ul className="lfooter__links">
            <li><Link to="/privacidad">Política de privacidad</Link></li>
            <li><Link to="/terminos">Términos de uso</Link></li>
            <li><Link to="/privacidad#cookies">Política de cookies</Link></li>
          </ul>
        </div>

        {/* Contacto */}
        <div>
          <p className="lfooter__col-title">Contacto</p>
          <ul className="lfooter__links">
            <li>
              <Link to="/contacto">Formulario de contacto</Link>
            </li>
            {/*
              NOTA: Los datos de contacto institucionales (correo, teléfono, dirección)
              deben ser proporcionados por el equipo responsable del producto.
              No se incluyen aquí para evitar información ficticia.
            */}
          </ul>
        </div>

      </div>

      <div className="lfooter__bottom">
        <p className="lfooter__copy">
          © {year} EduTrack. Todos los derechos reservados.
        </p>
      </div>
    </div>
  </footer>
)

export default LandingFooter