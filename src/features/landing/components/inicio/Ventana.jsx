// Captura real de EduTrack dentro de una ventana de navegador (barra con los tres puntos y la dirección).
// La imagen es ilustrativa: el texto alternativo describe qué pantalla muestra.
const Ventana = ({ src, alt, ancho = 1600, alto = 1000, direccion = 'app.edutrack.pe', className = '', prioridad = false }) => (
  <figure className={`lnd-ventana ${className}`}>
    <div className="lnd-ventana__barra" aria-hidden="true">
      <span /><span /><span />
      <p className="lnd-ventana__url">{direccion}</p>
    </div>
    <img src={src} alt={alt} width={ancho} height={alto} loading={prioridad ? 'eager' : 'lazy'}
      fetchpriority={prioridad ? 'high' : undefined} decoding="async" />
  </figure>
)

export default Ventana
