// Navegación dentro de una pantalla: Pestanas (cambian de vista) y Filtros (acotan una lista, con conteo).
import { useRef } from 'react'
import { Search } from 'lucide-react'
import { tx } from '../i18n'
import './Navegacion.css'

/** opciones: [{ valor, etiqueta, conteo? }]. Flechas izquierda/derecha mueven entre pestañas. */
export const Pestanas = ({ opciones, valor, onCambiar, etiqueta, className = '' }) => {
  const lista = useRef(null)
  const mover = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const i = Math.max(0, opciones.findIndex(o => o.valor === valor))
    const n = opciones.length
    const sig = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n
    onCambiar(opciones[sig].valor)
    lista.current?.querySelectorAll('[role="tab"]')[sig]?.focus()
  }
  return (
    <div ref={lista} className={`ui-pestanas ${className}`} role="tablist" aria-label={tx(etiqueta)} onKeyDown={mover}>
      {opciones.map((o, i) => {
        const activa = o.valor === valor
        // Si ninguna coincide (cargando, valor viejo), la primera sigue alcanzable con Tab
        const alcanzable = activa || (i === 0 && !opciones.some(x => x.valor === valor))
        return (
          <button key={o.valor} type="button" role="tab" aria-selected={activa} tabIndex={alcanzable ? 0 : -1}
            className={`ui-pestanas__item${activa ? ' es-activa' : ''}`} onClick={() => onCambiar(o.valor)}>
            {tx(o.etiqueta)}{o.conteo != null && <span className={`ui-pestanas__conteo${o.conteo ? '' : ' es-cero'}`}>{o.conteo}</span>}
          </button>
        )
      })}
    </div>
  )
}

/** Chips de filtro con conteo (uno activo) y, opcional, búsqueda. */
export const Filtros = ({ opciones, valor, onCambiar, busqueda, onBuscar, placeholderBusqueda = 'Buscar…', etiqueta = 'Filtrar', className = '' }) => (
  <div className={`ui-filtros ${className}`}>
    <div className="ui-filtros__chips" role="group" aria-label={tx(etiqueta)}>
      {opciones.map(o => (
        <button key={o.valor} type="button" aria-pressed={o.valor === valor}
          className={`ui-filtros__chip${o.valor === valor ? ' es-activo' : ''}`} onClick={() => onCambiar(o.valor)}>
          {tx(o.etiqueta)}{o.conteo != null && <span className="ui-filtros__conteo">{o.conteo}</span>}
        </button>
      ))}
    </div>
    {onBuscar && (
      <label className="ui-filtros__busqueda">
        <Search size={16} aria-hidden="true" />
        <input type="search" value={busqueda} onChange={(e) => onBuscar(e.target.value)} placeholder={tx(placeholderBusqueda)} aria-label={tx(placeholderBusqueda)} />
      </label>
    )}
  </div>
)
