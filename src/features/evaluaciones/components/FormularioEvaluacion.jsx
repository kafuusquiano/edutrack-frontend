// src/features/evaluaciones/components/FormularioEvaluacion.jsx
import { useState } from 'react'
import { createEvaluacion } from '../api/evaluacionApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import './FormularioEvaluacion.css'

/* ── Ícono estrella SVG ── */
const IconStar = ({ filled }) => (
  <svg width="22" height="22" viewBox="0 0 24 24"
    fill={filled ? '#facc15' : 'none'}
    stroke={filled ? '#f59e0b' : '#cbd5e1'}
    strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
)

const IconEnviar = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
)

const IconEmpresa = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/>
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
  </svg>
)

/* ── Criterios — keys en camelCase para coincidir con la entidad del backend ── */
const CRITERIOS = [
  { key: 'puntualidad',     label: 'Puntualidad',       desc: 'Cumplimiento de horarios y plazos'   },
  { key: 'responsabilidad', label: 'Responsabilidad',   desc: 'Cumplimiento de tareas asignadas'    },
  { key: 'trabajoEquipo',   label: 'Trabajo en equipo', desc: 'Colaboración con el equipo'          },
  { key: 'conocimientos',   label: 'Conocimientos',     desc: 'Dominio técnico del área'            },
  { key: 'comunicacion',    label: 'Comunicación',      desc: 'Claridad y efectividad al comunicar' },
]

const SCORE_LABELS = {
  0: '',
  1: 'Deficiente',
  2: 'Regular',
  3: 'Bueno',
  4: 'Muy bueno',
  5: 'Excelente',
}

/* ── Componente Estrellas ── */
const Estrellas = ({ value, onChange }) => {
  const [hover, setHover] = useState(0)
  const display = hover || value

  return (
    <div className="ef-stars" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          className={`ef-star-btn ${n <= display ? 'ef-star-btn--on' : ''}`}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          aria-label={`${n} de 5 — ${SCORE_LABELS[n]}`}
        >
          <IconStar filled={n <= display} />
        </button>
      ))}
      <span className={`ef-score-label ${display ? 'ef-score-label--visible' : ''}`}>
        {SCORE_LABELS[display]}
      </span>
    </div>
  )
}

/* ── Promedio de puntajes ── */
const calcPromedio = (puntajes) => {
  const vals = Object.values(puntajes).filter(v => v > 0)
  if (!vals.length) return 0
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)
}

const FormularioEvaluacion = ({ solicitudId, empresaNombre, tipo, onSuccess }) => {
  const { success, error } = useNotification()
  const [loading, setLoading]   = useState(false)
  const [puntajes, setPuntajes] = useState(
    Object.fromEntries(CRITERIOS.map(c => [c.key, 0]))
  )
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
    <form onSubmit={onSubmit} className="evaluacion-form">

      {/* ── Contexto ── */}
      {empresaNombre && (
        <div className="ef-context">
          <span className="ef-context__icon"><IconEmpresa /></span>
          <span className="ef-context__name">{empresaNombre}</span>
        </div>
      )}

      {/* ── Criterios ── */}
      <div className="ef-criterios">
        {CRITERIOS.map(c => (
          <div key={c.key} className="ef-criterio">
            <div className="ef-criterio__text">
              <p className="ef-criterio__label">{c.label}</p>
              <p className="ef-criterio__desc">{c.desc}</p>
            </div>
            <Estrellas
              value={puntajes[c.key]}
              onChange={val => setPuntajes(prev => ({ ...prev, [c.key]: val }))}
            />
          </div>
        ))}
      </div>

      {/* ── Resumen de progreso ── */}
      <div className="ef-resumen">
        <div className="ef-resumen__bar-track">
          <div
            className="ef-resumen__bar-fill"
            style={{ width: `${(calificados / CRITERIOS.length) * 100}%` }}
          />
        </div>
        <div className="ef-resumen__meta">
          <span className="ef-resumen__count">
            {calificados} de {CRITERIOS.length} criterios calificados
          </span>
          {completo && (
            <span className="ef-resumen__avg">
              Promedio: <strong>{promedio}</strong> / 5
            </span>
          )}
        </div>
      </div>

      {/* ── Encuesta de recomendación ── */}
      <fieldset className="ef-field ef-nps">
        <legend className="ef-label">
          {preguntaRecomendacion}
          <span className="ef-label__opt">Opcional · 0 = nada probable, 10 = muy probable</span>
        </legend>
        <div className="ef-nps__escala" role="radiogroup" aria-label={preguntaRecomendacion}>
          {[...Array(11)].map((_, n) => (
            <button key={n} type="button" role="radio" aria-checked={recomendaria === n}
              className={`ef-nps__opcion${recomendaria === n ? ' ef-nps__opcion--activa' : ''}`}
              onClick={() => setRecomendaria(recomendaria === n ? null : n)}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>

      {/* ── Comentario ── */}
      <div className="ef-field">
        <label className="ef-label">
          Comentario
          <span className="ef-label__opt">Opcional</span>
        </label>
        <textarea
          value={comentario}
          onChange={e => setComentario(e.target.value)}
          rows={3}
          placeholder="Describe brevemente el desempeño observado..."
          className="ef-textarea"
        />
      </div>

      {/* ── Submit ── */}
      <button
        type="submit"
        className="ef-submit"
        disabled={loading || !completo || submitted}
      >
        {loading ? (
          <>
            <span className="ef-spinner" />
            Enviando...
          </>
        ) : (
          <>
            <IconEnviar />
            Enviar evaluación
          </>
        )}
      </button>

    </form>
  )
}

export default FormularioEvaluacion