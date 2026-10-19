// Marco de las pantallas de acceso (login, registro, recuperar, verificar, activar, completar perfil), al estilo de los
// accesos de Vercel: fondo gris claro, barra con el logo y un botón para cambiar entre entrar y crear cuenta, el formulario
// (children) centrado en una columna estrecha y los enlaces legales al pie. El registro y completar perfil, que tienen
// más campos, van en una tarjeta blanca con borde.
import { Link, useLocation } from 'react-router-dom'
import useTituloPagina from '../../../shared/hooks/useTituloPagina'
import logo from '../../../assets/images/logo-edutrack.png'
import '../pages/auth.css'

const CON_TARJETA = ['/register', '/completar-perfil']

const AuthLayout = ({ children, titulo }) => {
  useTituloPagina(titulo)
  const { pathname } = useLocation()
  const enRegistro = pathname.startsWith('/register')
  const tarjeta = CON_TARJETA.some(r => pathname.startsWith(r))
  return (
    <div className="auth ds">
      <header className="auth__barra">
        <Link to="/" className="auth__brand" aria-label="EduTrack, ir al inicio">
          <img src={logo} alt="" className="auth__brand-logo" width="512" height="468" />
          <span className="auth__brand-nombre">EduTrack</span>
        </Link>
        {enRegistro
          ? <Link to="/login" className="auth__barra-accion">Iniciar sesión</Link>
          : <Link to="/register" className="auth__barra-accion">Crear cuenta</Link>}
      </header>

      <main className="auth__principal">
        <div className={`auth__columna${tarjeta ? ' auth__columna--tarjeta' : ''}`}>
          {children}
        </div>
      </main>

      <footer className="auth__pie">
        <Link to="/terminos">Términos</Link>
        <Link to="/privacidad">Privacidad</Link>
      </footer>
    </div>
  )
}

export default AuthLayout
