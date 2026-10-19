// src/shared/components/Loader/Loader.jsx
// Carga de una pantalla (cambio de ruta, sesión) o de una sección. Se anuncia a lectores de pantalla.
import { tx } from '../../i18n'
import './Loader.css'

const Loader = ({ fullScreen = false, text = 'Cargando…' }) => (
  <div className={fullScreen ? 'loader--fullscreen' : 'loader--inline'} role="status">
    <div className={`loader__spinner ${fullScreen ? 'loader__spinner--lg' : 'loader__spinner--sm'}`} aria-hidden="true" />
    <p className={fullScreen ? 'loader__text--lg' : 'loader__text--sm'}>{tx(text)}</p>
  </div>
)

export default Loader
