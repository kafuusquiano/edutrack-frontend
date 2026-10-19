// Contenedor de una sección de pantalla con título, descripción y acciones. Un solo nivel: nunca un Panel
// dentro de otro (para agrupar dentro de un panel, usar separadores o listas).
import './Panel.css'
import { tx } from '../i18n'

const Panel = ({ titulo, descripcion, acciones, children, como: Etiqueta = 'section', relleno = true, className = '', ...resto }) => (
  <Etiqueta className={`ui-panel ${relleno ? '' : 'ui-panel--sin-relleno'} ${className}`} {...resto}>
    {(titulo || acciones) && (
      <header className="ui-panel__cabecera">
        <div className="ui-panel__titulos">
          {titulo && <h2 className="ui-panel__titulo">{tx(titulo)}</h2>}
          {descripcion && <p className="ui-panel__desc">{tx(descripcion)}</p>}
        </div>
        {acciones && <div className="ui-panel__acciones">{acciones}</div>}
      </header>
    )}
    {children}
  </Etiqueta>
)

/** Encabezado de página: título, contexto y acción principal. */
export const EncabezadoPagina = ({ titulo, descripcion, acciones, children }) => (
  <header className="ui-encabezado">
    <div className="ui-encabezado__titulos">
      <h1 className="ui-encabezado__titulo">{tx(titulo)}</h1>
      {descripcion && <p className="ui-encabezado__desc">{tx(descripcion)}</p>}
    </div>
    {acciones && <div className="ui-encabezado__acciones">{acciones}</div>}
    {children}
  </header>
)

export default Panel
