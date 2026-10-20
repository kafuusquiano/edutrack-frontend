// Columna derecha de la portada: una foto por cada parte de la práctica (estudiante, empresa, institución) que se
// alterna sola con un fundido (4 s visible + 1 s de transición, en bucle), sin botones. Cada foto es sólida en la
// esquina inferior izquierda y se desvanece hacia el resto hasta fundirse con el fondo blanco (ver LandingPage.css).
// Debajo, solo el rótulo de la parte que se muestra (Estudiantes, Empresas o Instituciones), enlazado a su sección.
// Se detiene con el ratón o el foco encima, con la pestaña oculta y con «reducir movimiento» (queda la primera foto).
// Fotos: estudiante (banco propio del proyecto); empresa: Torre Interbank, sede de Intercorp (Wikimedia Commons,
// autor «Pussy Cat», licencia de atribución); institución: sede UTP Lima Centro (utp.edu.pe). Las de marcas de terceros
// son referenciales para la demo: revisar permisos antes de publicar.
import { useEffect, useState } from 'react'
import fotoEstudiante from '../../../../assets/images/portada/estudiante.webp'
import fotoEmpresa from '../../../../assets/images/portada/empresa-intercorp.webp'
import fotoInstitucion from '../../../../assets/images/portada/institucion-utp.webp'

const FOTOS = { estudiante: fotoEstudiante, empresa: fotoEmpresa, institucion: fotoInstitucion }
const VISIBLE_MS = 4000
const FUNDIDO_MS = 1000

const HeroCarrusel = ({ partes, iniciales }) => {
  const [actual, setActual] = useState(0)
  const [pausa, setPausa] = useState(false)

  useEffect(() => {
    const reducir = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (pausa || reducir?.matches) return undefined
    // Cada paso dura lo visible más el fundido: así cada foto queda 4 s entera en pantalla
    const id = setInterval(() => {
      if (!document.hidden) setActual(i => (i + 1) % partes.length)
    }, VISIBLE_MS + FUNDIDO_MS)
    return () => clearInterval(id)
  }, [pausa, partes.length])

  return (
    <div className="lnd-hero__lado" onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)} onBlur={() => setPausa(false)}>
      <div className="lnd-hero__fotos" aria-hidden="true">
        {partes.map((p, i) => (
          <img key={p.clave} src={FOTOS[p.clave]} alt="" width={640} height={800} decoding="async"
            loading={i === 0 ? 'eager' : 'lazy'} fetchpriority={i === 0 ? 'high' : undefined}
            className={`lnd-hero__foto lnd-hero__foto--${p.clave}${i === actual ? ' es-activa' : ''}`} />
        ))}
      </div>
      <ul className="lnd-hero__partes" aria-label="Para las tres partes de la práctica">
        {partes.map((p, i) => (
          <li key={p.clave} className={i === actual ? 'es-activa' : undefined}>
            <a href={`#parte-${p.clave}`}><span aria-hidden="true">{iniciales[p.clave]}</span>{p.rotulo}</a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default HeroCarrusel
