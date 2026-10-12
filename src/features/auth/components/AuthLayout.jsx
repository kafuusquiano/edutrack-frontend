// Marco de las pantallas de acceso (login, registro, recuperar, verificar, activar, completar perfil):
// a la izquierda la credencial de EduTrack sobre marino; a la derecha la marca y el formulario (children).
import { Link } from 'react-router-dom'
import marca from '../../../assets/images/marca/edutrack-marca.svg'
import simboloBlanco from '../../../assets/images/marca/edutrack-simbolo-blanco.svg'
import '../pages/auth.css'

const PARTES = [
  { clave: 'institucion', inicial: 'I', nombre: 'Institución', texto: 'Aprueba, sigue y emite la constancia.' },
  { clave: 'empresa',     inicial: 'E', nombre: 'Empresa',     texto: 'Recibe al practicante y valida sus horas.' },
  { clave: 'estudiante',  inicial: 'A', nombre: 'Estudiante',  texto: 'Registra horas, bitácora y documentos.' },
]

const AuthLayout = ({ children }) => (
  <div className="auth ds">
    <aside className="auth__panel" aria-hidden="true">
      <div className="auth__panel-contenido">
        <img src={simboloBlanco} alt="" className="auth__panel-simbolo" />
        <p className="auth__panel-titulo">Prácticas preprofesionales, de la solicitud a la constancia.</p>
        <ul className="auth__partes">
          {PARTES.map(p => (
            <li key={p.clave} className={`auth__parte auth__parte--${p.clave}`}>
              <span className="auth__parte-inicial">{p.inicial}</span>
              <span className="auth__parte-textos"><strong>{p.nombre}</strong>{p.texto}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>

    <main className="auth__form-wrap">
      <div className="auth__form-inner">
        <Link to="/" className="auth__brand" aria-label="EduTrack, ir al inicio">
          <img src={marca} alt="" className="auth__brand-logo" />
        </Link>
        {children}
      </div>
    </main>
  </div>
)

export default AuthLayout
