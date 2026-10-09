// Publicar o editar una oferta (empresa)
import { useState } from 'react'
import { CARRERAS } from '../../../config/constants'

const hoy = () => new Date().toISOString().slice(0, 10)
const VACIA = {
  titulo: '', descripcion: '', requisitos: '', area: '', modalidad: 'PRESENCIAL', vacantes: 1,
  carreras: [], fechaInicio: '', fechaFin: '', cierrePostulacion: '',
}

const FormularioOferta = ({ inicial, onGuardar, onCancelar }) => {
  const [form, setForm] = useState({ ...VACIA, ...inicial })
  const [guardando, setGuardando] = useState(false)
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const alternarCarrera = (c) => setForm(f => ({
    ...f, carreras: f.carreras.includes(c) ? f.carreras.filter(x => x !== c) : [...f.carreras, c],
  }))

  const enviar = async (e) => {
    e.preventDefault()
    setGuardando(true)
    try { await onGuardar({ ...form, vacantes: Number(form.vacantes) }) } finally { setGuardando(false) }
  }

  return (
    <form className="av-form" onSubmit={enviar}>
      <label className="av-campo">
        <span className="av-campo__label">Puesto</span>
        <input className="av-input" required maxLength={150} value={form.titulo} onChange={set('titulo')} placeholder="Ej: Practicante de desarrollo backend" />
      </label>
      <label className="av-campo">
        <span className="av-campo__label">Descripción</span>
        <textarea className="av-input av-input--area" required rows={4} maxLength={5000} value={form.descripcion} onChange={set('descripcion')}
          placeholder="Qué hará el practicante, en qué equipo y qué aprenderá" />
      </label>
      <label className="av-campo">
        <span className="av-campo__label">Requisitos (opcional)</span>
        <textarea className="av-input av-input--area" rows={2} maxLength={3000} value={form.requisitos || ''} onChange={set('requisitos')} />
      </label>
      <div className="of-fila">
        <label className="av-campo">
          <span className="av-campo__label">Área</span>
          <input className="av-input" maxLength={100} value={form.area || ''} onChange={set('area')} placeholder="Ej: Tecnología" />
        </label>
        <label className="av-campo">
          <span className="av-campo__label">Modalidad</span>
          <select className="av-input" value={form.modalidad} onChange={set('modalidad')}>
            <option value="PRESENCIAL">Presencial</option>
            <option value="HIBRIDA">Híbrida</option>
            <option value="REMOTA">Remota</option>
          </select>
        </label>
        <label className="av-campo">
          <span className="av-campo__label">Vacantes</span>
          <input className="av-input" type="number" min={1} max={100} required value={form.vacantes} onChange={set('vacantes')} />
        </label>
      </div>
      <div className="of-fila">
        <label className="av-campo">
          <span className="av-campo__label">Postulaciones hasta</span>
          <input className="av-input" type="date" required min={hoy()} value={form.cierrePostulacion} onChange={set('cierrePostulacion')} />
        </label>
        <label className="av-campo">
          <span className="av-campo__label">Inicio de la práctica</span>
          <input className="av-input" type="date" required min={form.cierrePostulacion || hoy()} value={form.fechaInicio} onChange={set('fechaInicio')} />
        </label>
        <label className="av-campo">
          <span className="av-campo__label">Fin de la práctica</span>
          <input className="av-input" type="date" required min={form.fechaInicio || hoy()} value={form.fechaFin} onChange={set('fechaFin')} />
        </label>
      </div>
      <fieldset className="av-campo">
        <legend className="av-campo__label">Carreras (sin elegir ninguna, la ven todas)</legend>
        <div className="av-alcances">
          {CARRERAS.map(c => (
            <label key={c} className={`av-alcance${form.carreras.includes(c) ? ' av-alcance--activo' : ''}`}>
              <input type="checkbox" checked={form.carreras.includes(c)} onChange={() => alternarCarrera(c)} />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="msj-doc__ayuda">Requiere un convenio vigente con la institución que cubra hasta el fin de la práctica.</p>
      <div className="av-acciones">
        <button type="button" className="com-btn com-btn--sec" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="com-btn com-btn--pri" disabled={guardando}>{inicial?.id ? 'Guardar cambios' : 'Publicar oferta'}</button>
      </div>
    </form>
  )
}

export default FormularioOferta
