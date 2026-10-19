// Carrusel del Inicio (estudiante y empresa): fotos reales y mensajes que salen del estado real de las prácticas.
// Cada diapositiva: { id, foto, titulo, texto, a?, accion? }. Fundido entre diapositivas; pestañas con progreso,
// pausa visible, anterior/siguiente y flechas del teclado. Se detiene con el ratón encima, con el foco dentro o con
// la pestaña del navegador oculta, y no rota solo si el usuario prefiere movimiento reducido.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import './CarruselInicio.css'
import { t, tx } from '../../../shared/i18n'

const INTERVALO = 7000

const reduceMovimiento = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const CarruselInicio = ({ diapositivas, etiqueta }) => {
  const [actual, setActual] = useState(0)
  const [pausado, setPausado] = useState(reduceMovimiento)
  const [suspendido, setSuspendido] = useState(false)   // ratón encima o foco dentro
  const [oculta, setOculta] = useState(false)           // pestaña del navegador en segundo plano
  const raiz = useRef(null)
  const total = diapositivas.length
  const indice = actual < total ? actual : 0              // si cambian los datos y hay menos diapositivas
  const quieto = pausado || suspendido || oculta || total < 2

  const ir = useCallback((i) => setActual(((i % total) + total) % total), [total])

  useEffect(() => {
    if (quieto) return undefined
    const t = setTimeout(() => ir(indice + 1), INTERVALO)
    return () => clearTimeout(t)
  }, [indice, quieto, ir])

  useEffect(() => {
    const alCambiar = () => setOculta(document.hidden)
    document.addEventListener('visibilitychange', alCambiar)
    return () => document.removeEventListener('visibilitychange', alCambiar)
  }, [])

  if (!total) return null

  const alTeclear = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const sig = ((indice + (e.key === 'ArrowRight' ? 1 : -1)) % total + total) % total
    setActual(sig)
    raiz.current?.querySelectorAll('[role="tab"]')[sig]?.focus()
  }

  return (
    <section ref={raiz} className={`ci${quieto ? ' es-quieto' : ''}`} aria-roledescription={t('carrusel')} aria-label={tx(etiqueta)}
      style={{ '--ci-intervalo': `${INTERVALO}ms` }}
      onMouseEnter={() => setSuspendido(true)} onMouseLeave={() => setSuspendido(false)}
      onFocus={() => setSuspendido(true)} onBlur={(e) => { if (!raiz.current?.contains(e.relatedTarget)) setSuspendido(false) }}>
      {diapositivas.map((d, i) => (
        <div key={d.id} id={`ci-${d.id}`} className={`ci-diapositiva${i === indice ? ' es-actual' : ''}`} role="tabpanel"
          aria-roledescription={t('diapositiva')} aria-label={t('{{n}} de {{total}}', { n: i + 1, total })} aria-hidden={i !== indice} inert={i !== indice ? '' : undefined}>
          <img src={d.foto} alt="" className="ci-foto" width="2240" height="720" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
          <div className="ci-contenido">
            <p className="ci-titulo">{t(d.titulo)}</p>
            {d.texto && <p className="ci-texto">{t(d.texto)}</p>}
            {d.a && (
              <Link to={d.a} className="ci-accion">{t(d.accion || 'Ir ahora')} <ArrowRight size={16} aria-hidden="true" /></Link>
            )}
          </div>
        </div>
      ))}

      {total > 1 && (
        <div className="ci-controles">
          <div className="ci-puntos" role="tablist" aria-label={t('Elegir mensaje')} onKeyDown={alTeclear}>
            {diapositivas.map((d, i) => (
              <button key={d.id} type="button" role="tab" aria-selected={i === indice} aria-controls={`ci-${d.id}`}
                aria-label={t(d.titulo)} tabIndex={i === indice ? 0 : -1}
                className={`ci-punto${i === indice ? ' es-actual' : ''}`} onClick={() => ir(i)}>
                <span key={`${indice}-${quieto}`} aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="ci-botones">
            <button type="button" className="ci-boton" onClick={() => ir(indice - 1)} aria-label={t('Mensaje anterior')}><ChevronLeft size={18} /></button>
            <button type="button" className="ci-boton" onClick={() => setPausado(p => !p)} aria-pressed={pausado}
              aria-label={t(pausado ? 'Reanudar el carrusel' : 'Pausar el carrusel')}>
              {pausado ? <Play size={16} /> : <Pause size={16} />}
            </button>
            <button type="button" className="ci-boton" onClick={() => ir(indice + 1)} aria-label={t('Mensaje siguiente')}><ChevronRight size={18} /></button>
          </div>
        </div>
      )}
    </section>
  )
}

export default CarruselInicio
