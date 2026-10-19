// Control segmentado (grupo de radios con aspecto de botones en línea): tema, idioma y otras elecciones cortas.
// Radios reales dentro de un fieldset: las flechas del teclado cambian de opción sin código extra.
// compacto: solo iconos de 24 px dentro de una píldora (como el selector de tema del pie de vercel.com);
// el nombre de cada opción queda para lectores de pantalla y como título al pasar el ratón.
import { useId } from 'react'
import { tx } from '../i18n'
import './Segmentado.css'

const Segmentado = ({ opciones, valor, onCambiar, etiqueta, compacto = false, className = '' }) => {
  const nombre = useId()
  return (
    <fieldset className={`ui-segmentado${compacto ? ' ui-segmentado--compacto' : ''} ${className}`}>
      <legend className="ds-oculto">{tx(etiqueta)}</legend>
      {opciones.map(({ valor: v, etiqueta: texto, Icono }) => (
        <label key={v} className={`ui-segmentado__opcion${valor === v ? ' es-activa' : ''}`} title={compacto ? tx(texto) : undefined}>
          <input type="radio" name={nombre} value={v} checked={valor === v} onChange={() => onCambiar(v)} className="ds-oculto" />
          {Icono && <Icono size={compacto ? 14 : 15} aria-hidden="true" />}
          <span className={compacto ? 'ds-oculto' : undefined}>{tx(texto)}</span>
        </label>
      ))}
    </fieldset>
  )
}

export default Segmentado
