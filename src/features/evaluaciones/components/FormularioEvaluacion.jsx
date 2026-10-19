// src/features/evaluaciones/components/FormularioEvaluacion.jsx
// Evaluación de una práctica finalizada: cinco criterios de 1 a 5, recomendación 0-10 (opcional) y comentario.
import { useState } from 'react'
import { Send, Star } from 'lucide-react'
import { createEvaluacion } from '../api/evaluacionApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { Boton, Campo, Progreso } from '../../../shared/ui'
import './FormularioEvaluacion.css'
import { t } from '../../../shared/i18n'

/* ── Criterios — keys en camelCase para coincidir con la entidad del backend ── */
const CRITERIOS = [
  { key: 'puntualidad',     label: 'Puntualidad',       desc: 'Cumplimiento de horarios y plazos'   },
  { key: 'responsabilidad', label: 'Responsabilidad',   desc: 'Cumplimiento de tareas asignadas'    },
  { key: 'trabajoEquipo',   label: 'Trabajo en equipo', desc: 'Colaboración con el equipo'          },
  { key: 'conocimientos',   label: 'Conocimientos',     desc: 'Dominio técnico del área'            },
  { key: 'comunicacion',    label: 'Comunicación',      desc: 'Claridad y efectividad al comunicar' },
]

const SCORE_LABELS = { 0: '', 1: 'Deficiente', 2: 'Regular', 3: 'Bueno', 4: 'Muy bueno', 5: 'Excelente' }

/* ── Estrellas: un grupo de opciones (radio) por criterio, con flechas del teclado ── */
const Estrellas = ({ nombre, etiqueta, value, onChange }) => {
  const [hover, setHover] = useState(0)
  const display = hover || value
  return (
    <div className="evf-estrellas" role="radiogroup" aria-label={t(etiqueta)} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map(n => (
        <label key={n} className={`evf-estrella${n <= display ? ' es-llena' : ''}`} onMouseEnter={() => setHover(n)}>
          <input type="radio" name={nombre} value={n} checked={value === n} onChange={() => onChange(n)} className="ds-oculto"
            aria-label={t('{{n}} de 5, {{nivel}}', { n, nivel: t(SCORE_LABELS[n]) })} />
          <Star size={24} aria-hidden="true" />
        </label>
      ))}
      <span className="evf-estrellas__texto" aria-hidden="true">{t(SCORE_LABELS[display])}</span>
    </div>
  )
}

/* ── Promedio de puntajes ── */
const calcPromedio = (puntajes) => {
  const vals = Object.values(puntajes).filter(v => v > 0)
  if (!vals.length) return 0
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)
}

const FormularioEvaluacion = ({ solicitudId, evaluadoNombre, tipo, onSuccess }) => {
  const { success, error } = useNotification()
  const [loading, setLoading]   = useState(false)
  const [puntajes, setPuntajes] = useState(Object.fromEntries(CRITERIOS.map(c => [c.key, 0])))
  const [comentario, setComentario] = useState('')
  // Encuesta opcional (0 a 10): alimenta el NPS por empresa de los reportes de la coordinación
  const [recomendaria, setRecomendaria] = useState(null)
  const preguntaRecomendacion = tipo === 'ESTUDIANTE_A_EMPRESA'
    ? '¿Recomendarías esta empresa a otros estudiantes?'
    : '¿Volverías a recibir practicantes de esta institución?'

  const calificados = Object.values(puntajes).filter(v => v > 0).length
  const promedio    = calcPromedio(puntajes)
  const completo    = calificados === CRITERIOS.length

  const [submitted, setSubmitted] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!completo)  { error('Califica todos los criterios antes de enviar'); return }
    if (submitted)  return  // bloquea doble envío
    setSubmitted(true)
    setLoading(true)
    try {
      await createEvaluacion({ solicitudId, tipo, puntajes, comentario, recomendaria })
      success('Evaluación enviada correctamente')
      onSuccess?.()
    } catch (err) {
      const msg = err?.response?.data?.message || ''
      if (msg.toLowerCase().includes('ya existe')) {
        // El primer envío sí funcionó — tratarlo como éxito
        success('Evaluación ya registrada correctamente')
        onSuccess?.()
      } else {
        error(msg || 'Error al enviar la evaluación')
        setSubmitted(false)  // permite reintentar solo si falló
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="evf">
      {evaluadoNombre && <p className="evf-contexto">{t('Evalúas a')} <strong>{evaluadoNombre}</strong></p>}

      <ul className="evf-criterios">
        {CRITERIOS.map(c => (
          <li key={c.key} className="evf-criterio">
            <div className="evf-criterio__textos">
              <p className="evf-criterio__nombre">{t(c.label)}</p>
              <p className="evf-criterio__desc">{t(c.desc)}</p>
            </div>
            <Estrellas nombre={`${solicitudId}-${c.key}`} etiqueta={c.label} value={puntajes[c.key]}
              onChange={val => setPuntajes(prev => ({ ...prev, [c.key]: val }))} />
          </li>
        ))}
      </ul>

      <div className="evf-resumen">
        <Progreso valor={calificados} total={CRITERIOS.length} unidad="" compacto etiqueta="Criterios calificados" />
        <p className="evf-resumen__texto">
          {t('{{n}} de {{total}} criterios calificados', { n: calificados, total: CRITERIOS.length })}
          {completo && <> · {t('Promedio')} <strong>{promedio}</strong> / 5</>}
        </p>
      </div>

      <fieldset className="evf-nps">
        <legend className="evf-nps__pregunta">{t(preguntaRecomendacion)}</legend>
        <p className="evf-nota">{t('Opcional · 0 = nada probable, 10 = muy probable')}</p>
        <div className="evf-nps__escala" role="radiogroup" aria-label={t(preguntaRecomendacion)}>
          {[...Array(11)].map((_, n) => (
            <button key={n} type="button" role="radio" aria-checked={recomendaria === n}
              className={`evf-nps__opcion${recomendaria === n ? ' es-activa' : ''}`}
              onClick={() => setRecomendaria(recomendaria === n ? null : n)}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>

      <Campo como="textarea" etiqueta="Comentario (opcional)" rows={3} value={comentario}
        onChange={e => setComentario(e.target.value)} placeholder="Describe brevemente el desempeño observado…" />

      <Boton type="submit" icono={Send} cargando={loading} disabled={!completo || submitted} anchoCompleto>Enviar evaluación</Boton>
    </form>
  )
}

export default FormularioEvaluacion
