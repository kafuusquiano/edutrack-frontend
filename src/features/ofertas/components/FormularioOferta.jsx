// Publicar o editar una oferta (empresa)
import { hoyISO } from '../../../shared/utils/formatDate'
import { useState } from 'react'
import { Send } from 'lucide-react'
import { CARRERAS } from '../../../config/constants'
import { Boton, Campo } from '../../../shared/ui'
import { t } from '../../../shared/i18n'

// Fecha local (no UTC): después de las 19:00 en Perú, la UTC ya es mañana y no dejaba elegir hoy
const hoy = hoyISO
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
    <form className="ofr-form" onSubmit={enviar}>
      <Campo etiqueta="Puesto" requerido maxLength={150} value={form.titulo} onChange={set('titulo')} placeholder="Ej.: Practicante de desarrollo backend" />
      <Campo como="textarea" etiqueta="Descripción" requerido rows={4} maxLength={5000} value={form.descripcion} onChange={set('descripcion')}
        placeholder="Qué hará el practicante, en qué equipo y qué aprenderá" />
      <Campo como="textarea" etiqueta="Requisitos (opcional)" rows={2} maxLength={3000} value={form.requisitos || ''} onChange={set('requisitos')} />
      <div className="ofr-fila">
        <Campo etiqueta="Área" maxLength={100} value={form.area || ''} onChange={set('area')} placeholder="Ej.: Tecnología" />
        <Campo como="select" etiqueta="Modalidad" value={form.modalidad} onChange={set('modalidad')}>
          <option value="PRESENCIAL">{t('Presencial')}</option>
          <option value="HIBRIDA">{t('Híbrida')}</option>
          <option value="REMOTA">{t('Remota')}</option>
        </Campo>
        <Campo etiqueta="Vacantes" type="number" inputMode="numeric" min={1} max={100} requerido value={form.vacantes} onChange={set('vacantes')} />
      </div>
      <div className="ofr-fila">
        <Campo etiqueta="Postulaciones hasta" type="date" requerido min={hoy()} value={form.cierrePostulacion} onChange={set('cierrePostulacion')} />
        <Campo etiqueta="Inicio de la práctica" type="date" requerido min={form.cierrePostulacion || hoy()} value={form.fechaInicio} onChange={set('fechaInicio')} />
        <Campo etiqueta="Fin de la práctica" type="date" requerido min={form.fechaInicio || hoy()} value={form.fechaFin} onChange={set('fechaFin')} />
      </div>
      <fieldset className="ofr-carreras">
        <legend className="ofr-carreras__titulo">{t('Carreras')}</legend>
        <p className="ofr-nota">{form.carreras.length ? t('La verán {{count}} carreras.', { count: form.carreras.length }) : t('Sin elegir ninguna, la ven todas las carreras.')}</p>
        <div className="ofr-carreras__lista">
          {CARRERAS.map(c => (
            <label key={c} className={`ofr-carrera${form.carreras.includes(c) ? ' es-activa' : ''}`}>
              <input type="checkbox" checked={form.carreras.includes(c)} onChange={() => alternarCarrera(c)} />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="ofr-acciones">
        <Boton variante="secundario" onClick={onCancelar} disabled={guardando}>Cancelar</Boton>
        <Boton type="submit" icono={inicial?.id ? undefined : Send} cargando={guardando}>{inicial?.id ? 'Guardar cambios' : 'Publicar oferta'}</Boton>
      </div>
    </form>
  )
}

export default FormularioOferta
