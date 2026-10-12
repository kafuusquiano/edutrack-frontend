// Marco de las pantallas de acceso (login, registro, recuperar, verificar, activar, completar perfil):
// a la izquierda el panel con el mensaje y la ilustración (el texto va en su propio bloque: nunca tapa la imagen);
// a la derecha el logo original y el formulario (children).
import { Link } from 'react-router-dom'
import logo from '../../../assets/images/logo-edutrack.png'
import ilustracion from '../../../assets/images/auth-panel.webp'
import '../pages/auth.css'

const AuthLayout = ({ children }) => (
  <div className="auth ds">
    <aside className="auth__panel">
      <div className="auth__panel-texto">
        <p className="auth__panel-rotulo">EduTrack · Prácticas preprofesionales</p>
        <p className="auth__panel-titulo">Tu práctica, <span>de la solicitud a la constancia.</span></p>
        <p className="auth__panel-sub">Horas, bitácora, documentos y evaluación en un solo lugar, junto a tu institución y tu empresa.</p>
      </div>
      <img src={ilustracion} alt="" className="auth__panel-imagen" width="1625" height="968" />
    </aside>

    <main className="auth__form-wrap">
      <div className="auth__form-inner">
        <Link to="/" className="auth__brand" aria-label="EduTrack, ir al inicio">
          <img src={logo} alt="" className="auth__brand-logo" width="512" height="468" />
          <span className="auth__brand-nombre">EduTrack</span>
        </Link>
        {children}
      </div>
    </main>
  </div>
)

export default AuthLayout
