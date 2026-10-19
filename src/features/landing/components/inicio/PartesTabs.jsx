// «Una práctica, tres partes»: pestañas Estudiante / Empresa / Institución; cada una muestra lo que hace esa
// parte y una captura real de su pantalla de inicio. Pestañas accesibles (flechas, Inicio y Fin).
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import Ventana from './Ventana'
import capturaEstudiante from '../../../../assets/images/producto/estudiante.webp'
import capturaEmpresa from '../../../../assets/images/producto/empresa.webp'
import capturaCoordinacion from '../../../../assets/images/producto/coordinacion.webp'

const PARTES = [
  {
    clave: 'estudiante', inicial: 'A', nombre: 'Estudiante', captura: capturaEstudiante,
    titulo: 'Sabe en todo momento qué le toca.',
    puntos: ['Postula a ofertas de su carrera con su CV', 'Registra horas y ve su avance con las aprobadas',
      'Presenta su plan y la bitácora de cada semana', 'Descarga su constancia al terminar'],
    alt: 'Inicio del estudiante en EduTrack: su práctica, el siguiente paso y accesos rápidos',
  },
  {
    clave: 'empresa', inicial: 'E', nombre: 'Empresa', captura: capturaEmpresa,
    titulo: 'Supervisa sin hojas de cálculo.',
    puntos: ['Publica ofertas y revisa postulantes con su CV', 'Asigna supervisores a cada practicante',
      'Aprueba horas, planes e informes en bloque', 'Finaliza la práctica y evalúa el desempeño'],
    alt: 'Inicio de la empresa en EduTrack: pendientes, practicantes y convenios',
  },
  {
    clave: 'institucion', inicial: 'I', nombre: 'Institución', captura: capturaCoordinacion,
    titulo: 'Ve cada práctica, con evidencia.',
    puntos: ['Aprueba solicitudes con convenio vigente', 'Sigue horas, plan y bitácora de cada estudiante',
      'Detecta a quién le falta y por qué', 'Emite constancias verificables y reportes'],
    alt: 'Panel de coordinación en EduTrack: cola de trabajo, estudiantes en riesgo y empresas',
  },
]

const PartesTabs = () => {
  const [actual, setActual] = useState(0)
  const lista = useRef(null)
  const p = PARTES[actual]

  const mover = (e) => {
    const n = PARTES.length
    const sig = { ArrowRight: (actual + 1) % n, ArrowLeft: (actual - 1 + n) % n, Home: 0, End: n - 1 }[e.key]
    if (sig === undefined) return
    e.preventDefault()
    setActual(sig)
    lista.current?.querySelectorAll('[role="tab"]')[sig]?.focus()
  }

  return (
    <div className="lnd-partes">
      <div ref={lista} className="lnd-partes__tabs" role="tablist" aria-label="Partes de la práctica" onKeyDown={mover}>
        {PARTES.map((x, i) => (
          <button key={x.clave} type="button" role="tab" id={`lnd-tab-${x.clave}`} aria-controls="lnd-panel-partes"
            aria-selected={i === actual} tabIndex={i === actual ? 0 : -1}
            className={`lnd-partes__tab lnd-partes__tab--${x.clave}${i === actual ? ' es-actual' : ''}`} onClick={() => setActual(i)}>
            <span className="lnd-partes__inicial" aria-hidden="true">{x.inicial}</span>{x.nombre}
          </button>
        ))}
      </div>
      <div id="lnd-panel-partes" role="tabpanel" aria-labelledby={`lnd-tab-${p.clave}`} className={`lnd-partes__panel lnd-partes__panel--${p.clave}`} key={p.clave}>
        <div className="lnd-partes__texto">
          <h3>{p.titulo}</h3>
          <ul>{p.puntos.map(t => <li key={t}><span><Check size={14} strokeWidth={3} aria-hidden="true" /></span>{t}</li>)}</ul>
          <Link to="/register" className="lnd-enlace">Crear cuenta como {p.nombre.toLowerCase()} <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <Ventana src={p.captura} alt={p.alt} className="lnd-partes__ventana" />
      </div>
    </div>
  )
}

export default PartesTabs
