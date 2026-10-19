// Botón del sistema de diseño. Reemplaza a .btn, .com-btn, .et-btn, .cp-btn… (ver docs/DESIGN-SYSTEM.md)
// variante: primario | secundario | fantasma | peligro   ·   tamano: sm | md
import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import './Boton.css'
import { tx } from '../i18n'

const Boton = forwardRef(({
  children,
  variante = 'primario',
  tamano = 'md',
  icono: Icono,
  cargando = false,
  anchoCompleto = false,
  type = 'button',
  disabled,
  onClick,
  className = '',
  'aria-label': ariaLabel,
  title,
  ...resto
}, ref) => (
  <button
    ref={ref}
    type={type}
    // Cargando usa aria-disabled y no disabled: un botón deshabilitado pierde el foco (y un diálogo, su trampa de foco)
    disabled={disabled}
    aria-disabled={cargando || undefined}
    aria-busy={cargando || undefined}
    onClick={cargando ? (e) => e.preventDefault() : onClick}
    className={['ui-boton', `ui-boton--${variante}`, `ui-boton--${tamano}`,
      anchoCompleto && 'ui-boton--completo', !children && 'ui-boton--solo-icono', className].filter(Boolean).join(' ')}
    aria-label={tx(ariaLabel)}
    title={tx(title)}
    {...resto}
  >
    {cargando
      ? <Loader2 className="ui-boton__giro" size={16} aria-hidden="true" />
      : Icono && <Icono size={16} aria-hidden="true" />}
    {children && <span>{tx(children)}</span>}
  </button>
))
Boton.displayName = 'Boton'

export default Boton
