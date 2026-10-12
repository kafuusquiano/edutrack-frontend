// «Una práctica, tres partes»: un selector cambia un solo panel grande (foto + lo que hace cada parte)
import { useRef, useState } from 'react'
import { Check } from 'lucide-react'
import fotoEstudiante from '../../../../assets/images/banners/banner4.webp'
import fotoEmpresa from '../../../../assets/images/banners/banner2.webp'
import fotoInstitucion from '../../../../assets/images/banners/banner7.webp'

const PARTES = [
  {
    clave: 'estudiante', inicial: 'A', nombre: 'Estudiante', foto: fotoEstudiante,
    lema: 'Registra, entrega y avanza.',
    puntos: ['Postula a ofertas de tu carrera con tu CV', 'Registra horas y ve tu avance con las aprobadas',
      'Presenta tu plan y la bitácora semanal', 'Conversa con tu empresa y tu coordinación', 'Descarga tu constancia al terminar'],
  },
  {
    clave: 'empresa', inicial: 'E', nombre: 'Empresa', foto: fotoEmpresa,
    lema: 'Recibe, supervisa y evalúa.',
    puntos: ['Publica ofertas y revisa postulantes con su CV', 'Invita supervisores y asígnales practicantes',
      'Aprueba horas, planes e informes semanales', 'Finaliza la práctica y evalúa el desempeño'],
  },
  {
    clave: 'institucion', inicial: 'I', nombre: 'Institución', foto: fotoInstitucion,
    lema: 'Aprueba, acompaña y certifica.',
    puntos: ['Aprueba solicitudes y administra convenios', 'Sigue cada práctica: horas, plan y bitácora',
      'Detecta estudiantes en riesgo y el motivo', 'Emite constancias verificables y reportes'],
  },
]

const SelectorPartes = () => {
  const [actual, setActual] = useState(0)
  const lista = useRef(null)
  const p = PARTES[actual]

  const mover = (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    const sig = (actual + (e.key === 'ArrowRight' ? 1 : -1) + PARTES.length) % PARTES.length
    setActual(sig)
    lista.current?.querySelectorAll('[role="tab"]')[sig]?.focus()
  }

  return (
    <section className="lp-seccion lp-revelar" id="partes" aria-labelledby="lp-partes-titulo">
      <div className="pub-contenedor">
        <h2 id="lp-partes-titulo" className="lp-titulo">Una práctica, tres partes. Cada una ve lo suyo.</h2>
        <div ref={lista} className="lps-selector" role="tablist" aria-label="Partes de la práctica" onKeyDown={mover}>
          {PARTES.map((x, i) => (
            <button key={x.clave} type="button" role="tab" id={`lps-tab-${x.clave}`} aria-controls="lps-panel"
              aria-selected={i === actual} tabIndex={i === actual ? 0 : -1}
              className={`lps-opcion lps-opcion--${x.clave}${i === actual ? ' es-actual' : ''}`} onClick={() => setActual(i)}>
              <span className="lps-opcion__inicial" aria-hidden="true">{x.inicial}</span>{x.nombre}
            </button>
          ))}
        </div>
        <div id="lps-panel" role="tabpanel" aria-labelledby={`lps-tab-${p.clave}`} className={`lps-panel lps-panel--${p.clave}`} key={p.clave}>
          <img src={p.foto} alt="" className="lps-panel__foto" loading="lazy" width="1120" height="352" />
          <div className="lps-panel__texto">
            <p className="lps-panel__lema">{p.lema}</p>
            <ul className="lps-panel__puntos">
              {p.puntos.map(t => <li key={t}><Check size={18} aria-hidden="true" />{t}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export default SelectorPartes
