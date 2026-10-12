// Portada en carrusel: tres mensajes (estudiantes, empresas, instituciones) con fotos reales.
// Accesible: pausa visible, pestañas con nombre, se detiene al pasar el ratón o al enfocarlo, y no rota solo
// si el usuario prefiere movimiento reducido. Fundido entre diapositivas (solo opacidad).
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import fotoEstudiantes from '../../../../assets/images/banners/banner1.webp'
import fotoEmpresas from '../../../../assets/images/banners/banner6.webp'
import fotoInstituciones from '../../../../assets/images/banners/banner7.webp'

const DIAPOSITIVAS = [
  {
    id: 'estudiantes', pestana: 'Estudiantes', foto: fotoEstudiantes, ancho: 2143, alto: 734,
    titulo: 'Tu práctica, de la solicitud a la constancia.',
    texto: 'Registra tus horas, entrega tu bitácora y descarga una constancia que cualquiera puede verificar.',
  },
  {
    id: 'empresas', pestana: 'Empresas', foto: fotoEmpresas, ancho: 2241, alto: 702,
    titulo: 'Practicantes bien acompañados.',
    texto: 'Publica ofertas, asigna supervisores y aprueba horas e informes desde un solo panel.',
  },
  {
    id: 'instituciones', pestana: 'Instituciones', foto: fotoInstituciones, ancho: 1983, alto: 793,
    titulo: 'Cada práctica, bajo control y con evidencia.',
    texto: 'Convenios, seguimiento semanal, alertas de riesgo y constancias con código QR.',
  },
]
const INTERVALO = 6000

const reduceMovimiento = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const CarruselPortada = () => {
  const [actual, setActual] = useState(0)
  const [pausado, setPausado] = useState(reduceMovimiento)   // con movimiento reducido no rota solo
  const [suspendido, setSuspendido] = useState(false)         // ratón encima o foco dentro
  const raiz = useRef(null)
  const total = DIAPOSITIVAS.length

  const ir = useCallback((i) => setActual((i + total) % total), [total])

  useEffect(() => {
    if (pausado || suspendido) return undefined
    const t = setTimeout(() => ir(actual + 1), INTERVALO)
    return () => clearTimeout(t)
  }, [actual, pausado, suspendido, ir])

  const alTeclear = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(actual + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(actual - 1) }
  }

  return (
    <section ref={raiz} className={`lpc${pausado || suspendido ? ' es-quieto' : ''}`} aria-roledescription="carrusel" aria-label="EduTrack para cada parte"
      onMouseEnter={() => setSuspendido(true)} onMouseLeave={() => setSuspendido(false)}
      onFocus={() => setSuspendido(true)} onBlur={(e) => { if (!raiz.current?.contains(e.relatedTarget)) setSuspendido(false) }}>
      {DIAPOSITIVAS.map((d, i) => (
        <div key={d.id} className={`lpc-diapositiva${i === actual ? ' es-actual' : ''}`} role="group" aria-roledescription="diapositiva"
          aria-label={`${i + 1} de ${total}: ${d.pestana}`} aria-hidden={i !== actual} inert={i !== actual ? '' : undefined}>
          <img src={d.foto} alt="" className="lpc-foto" width={d.ancho} height={d.alto}
            fetchpriority={i === 0 ? 'high' : undefined} loading={i === 0 ? 'eager' : 'lazy'} />
          <div className="pub-contenedor lpc-contenido">
            {i === 0 ? <h1 className="lpc-titulo">{d.titulo}</h1> : <p className="lpc-titulo">{d.titulo}</p>}
            <p className="lpc-texto">{d.texto}</p>
            <div className="lpc-acciones">
              <Link to="/register" className="pub-boton pub-boton--primario">Crear cuenta <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link to="/login" className="pub-boton pub-boton--borde-claro">Iniciar sesión</Link>
            </div>
          </div>
        </div>
      ))}

      <div className="pub-contenedor lpc-controles">
        <div className="lpc-pestanas" role="tablist" aria-label="Elegir mensaje" onKeyDown={alTeclear}>
          {DIAPOSITIVAS.map((d, i) => (
            <button key={d.id} type="button" role="tab" aria-selected={i === actual} tabIndex={i === actual ? 0 : -1}
              className={`lpc-pestana${i === actual ? ' es-actual' : ''}`} onClick={() => ir(i)}>
              <span className="lpc-pestana__barra" aria-hidden="true"><span key={`${actual}-${pausado || suspendido}`} /></span>
              {d.pestana}
            </button>
          ))}
        </div>
        <div className="lpc-botones">
          <button type="button" className="lpc-boton" onClick={() => ir(actual - 1)} aria-label="Anterior"><ChevronLeft size={20} /></button>
          <button type="button" className="lpc-boton" onClick={() => setPausado(p => !p)} aria-pressed={pausado}
            aria-label={pausado ? 'Reanudar el carrusel' : 'Pausar el carrusel'}>
            {pausado ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <button type="button" className="lpc-boton" onClick={() => ir(actual + 1)} aria-label="Siguiente"><ChevronRight size={20} /></button>
        </div>
      </div>
    </section>
  )
}

export default CarruselPortada
