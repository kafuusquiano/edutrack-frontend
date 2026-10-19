// Campo de formulario con etiqueta, ayuda y error enlazados (aria-describedby / aria-invalid).
// como: input | textarea | select   ·   el resto de props van al control (value, onChange, type…)
import { useId } from 'react'
import './Campo.css'
import { tx } from '../i18n'

const Campo = ({ etiqueta, ayuda, error, requerido = false, como = 'input', id, className = '', children, ...control }) => {
  const auto = useId()
  const idControl = id || auto
  const idAyuda = ayuda ? `${idControl}-ayuda` : undefined
  const idError = error ? `${idControl}-error` : undefined
  const Control = como
  return (
    <div className={`ui-campo ${error ? 'tiene-error' : ''} ${className}`}>
      {etiqueta && (
        <label className="ui-campo__etiqueta" htmlFor={idControl}>
          {tx(etiqueta)}{requerido && <span className="ui-campo__req" aria-hidden="true"> *</span>}
        </label>
      )}
      <Control
        id={idControl}
        className={`ui-campo__control ui-campo__control--${como}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={[idError, idAyuda].filter(Boolean).join(' ') || undefined}
        required={requerido}
        {...control}
        placeholder={tx(control.placeholder)}
        title={tx(control.title)}
      >
        {children}
      </Control>
      {error && <p id={idError} className="ui-campo__error">{tx(error)}</p>}
      {ayuda && <p id={idAyuda} className="ui-campo__ayuda">{tx(ayuda)}</p>}
    </div>
  )
}

export default Campo
