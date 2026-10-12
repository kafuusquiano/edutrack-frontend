// Marco de toda página pública (portada, contacto, legales, verificar constancia): barra, contenido y pie
import NavPublica from './NavPublica'
import PiePublico from './PiePublico'
import './publico.css'

const PaginaPublica = ({ children, className = '' }) => (
  <div className={`pub ds ${className}`}>
    <a href="#contenido" className="pub-saltar">Saltar al contenido</a>
    <NavPublica />
    <main id="contenido" tabIndex={-1} className="pub-main">{children}</main>
    <PiePublico />
  </div>
)

export default PaginaPublica
