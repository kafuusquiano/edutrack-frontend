// Pie de las páginas públicas: marca, enlaces, franjas de las tres partes y la palabra EDUTRACK de cierre
import { Link } from 'react-router-dom'
import logo from '../../../../assets/images/logo-edutrack.png'

const anio = new Date().getFullYear()

const PiePublico = () => (
  <footer className="pub-pie">
    <div className="pub-pie__franjas" aria-hidden="true"><span /><span /><span /></div>
    <div className="pub-contenedor pub-pie__rejilla">
      <div className="pub-pie__marca">
        <Link to="/" className="pub-pie__logo" aria-label="EduTrack, inicio">
          <span className="pub-pie__logo-ficha"><img src={logo} alt="" width="512" height="468" /></span><span>EduTrack</span>
        </Link>
        <p>Gestión y seguimiento de prácticas preprofesionales. Une a la institución, la empresa y el estudiante en un mismo registro.</p>
      </div>
      <nav aria-label="Plataforma">
        <p className="pub-pie__titulo">Plataforma</p>
        <ul>
          <li><a href="/#partes">Para cada parte</a></li>
          <li><a href="/#funcionalidades">Funcionalidades</a></li>
          <li><a href="/#como-funciona">Cómo funciona</a></li>
          <li><Link to="/verificar">Verificar una constancia</Link></li>
        </ul>
      </nav>
      <nav aria-label="Legal">
        <p className="pub-pie__titulo">Legal</p>
        <ul>
          <li><Link to="/privacidad">Política de privacidad</Link></li>
          <li><Link to="/terminos">Términos de uso</Link></li>
          <li><Link to="/privacidad#cookies">Cookies</Link></li>
        </ul>
      </nav>
      <nav aria-label="Contacto">
        <p className="pub-pie__titulo">Contacto</p>
        <ul>
          <li><Link to="/contacto">Formulario de contacto</Link></li>
          <li><Link to="/login">Iniciar sesión</Link></li>
        </ul>
      </nav>
    </div>
    <div className="pub-contenedor pub-pie__final">© {anio} EduTrack. Todos los derechos reservados.</div>
    <p className="pub-pie__gigante" aria-hidden="true">EDUTRACK</p>
  </footer>
)

export default PiePublico
