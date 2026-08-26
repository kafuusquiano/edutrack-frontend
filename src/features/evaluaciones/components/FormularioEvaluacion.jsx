// src/features/evaluaciones/components/FormularioEvaluacion.jsx
import { useState } from 'react'
import { createEvaluacion } from '../../../api/evaluacionApi'
import { useNotification } from '../../../context/NotificationContext'
import Button from '../../../components/common/Button/Button'
import './FormularioEvaluacion.css'

const CRITERIOS = [
  { key: 'puntualidad',     label: 'Puntualidad'      },
  { key: 'responsabilidad', label: 'Responsabilidad'  },
  { key: 'trabajo_equipo',  label: 'Trabajo en equipo' },
  { key: 'conocimientos',   label: 'Conocimientos'    },
  { key: 'comunicacion',    label: 'Comunicación'      },
]

const Estrellas = ({ value, onChange }) => (
  <div className="estrellas">
    {[1, 2, 3, 4, 5].map(n => (
      <button
        key={n}
        type="button"
        onClick={() => onChange(n)}
        className={`estrella-btn ${n <= value ? 'estrella-btn--activa' : ''}`}
      >
        ★
      </button>
    ))}
  </div>
)

const FormularioEvaluacion = ({ solicitudId, tipo, onSuccess }) => {
  const { success, error } = useNotification()
  const [loading, setLoading] = useState(false)
  const [puntajes, setPuntajes] = useState(
    Object.fromEntries(CRITERIOS.map(c => [c.key, 0]))
  )
  const [comentario, setComentario] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    const sinCalificar = Object.values(puntajes).some(v => v === 0)
    if (sinCalificar) { error('Califica todos los criterios'); return }
    setLoading(true)
    try {
      await createEvaluacion({ solicitudId, tipo, puntajes, comentario })
      success('Evaluación enviada correctamente')
      onSuccess?.()
    } catch {
      error('Error al enviar la evaluación')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="evaluacion-form">
      {CRITERIOS.map(c => (
        <div key={c.key} className="evaluacion-criterio">
          <p className="evaluacion-criterio__label">{c.label}</p>
          <Estrellas
            value={puntajes[c.key]}
            onChange={val => setPuntajes(prev => ({ ...prev, [c.key]: val }))}
          />
        </div>
      ))}

      <div className="evaluacion-comentario">
        <label className="evaluacion-comentario__label">Comentario</label>
        <textarea
          value={comentario}
          onChange={e => setComentario(e.target.value)}
          rows={3}
          placeholder="Escribe un comentario sobre el desempeño..."
          className="evaluacion-comentario__textarea"
        />
      </div>

      <Button type="submit" fullWidth disabled={loading}>
        {loading ? 'Enviando...' : 'Enviar evaluación'}
      </Button>
    </form>
  )
}

export default FormularioEvaluacion