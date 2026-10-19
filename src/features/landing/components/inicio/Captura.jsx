// Captura real de EduTrack integrada en la sección, como en vercel.com: sin marco de ventana ni sombra; se desvanece
// hacia abajo (y levemente a los lados) con mask-image para fundirse con el fondo. El texto alternativo dice qué pantalla es.
const Captura = ({ src, alt, ancho = 1600, alto = 1000, className = '', prioridad = false }) => (
  <img src={src} alt={alt} width={ancho} height={alto} className={`lnd-captura ${className}`}
    loading={prioridad ? 'eager' : 'lazy'} fetchpriority={prioridad ? 'high' : undefined} decoding="async" />
)

export default Captura
