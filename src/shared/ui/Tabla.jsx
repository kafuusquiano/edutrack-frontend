// Tabla de datos: cabeceras ordenables, cifras alineadas, estados de carga/vacío/error y, bajo 640 px,
// cada fila se apila como ficha con sus etiquetas (sin desplazamiento horizontal).
// columnas: [{ clave, etiqueta, render?(fila), alinear?: 'inicio'|'fin', ordenable?, principal? }]
// Con renderExpansion, la fila cuya clave es `expandida` se abre en su sitio con ese contenido (detalle y acciones).
import { Fragment } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { EstadoVacio, EstadoError } from './Avisos'
import { t, tx } from '../i18n'
import './Tabla.css'

const Tabla = ({
  columnas, filas, claveFila = 'id', cargando = false, error = null, onReintentar,
  vacio = { titulo: 'No hay datos todavía' }, orden, onOrdenar, onFila, filaActiva, etiqueta, className = '',
  expandida, renderExpansion,
}) => {
  if (error) return <EstadoError onReintentar={onReintentar}>{typeof error === 'string' ? error : undefined}</EstadoError>

  const alternar = (clave) => {
    if (!onOrdenar) return
    const dir = orden?.clave === clave && orden.dir === 'asc' ? 'desc' : 'asc'
    onOrdenar({ clave, dir })
  }

  const ordenables = onOrdenar ? columnas.filter(c => c.ordenable) : []

  return (
    <div className={`ui-tabla ${className}`} aria-busy={cargando || undefined}>
      {/* Bajo 640 px la cabecera se oculta: el orden se elige aquí */}
      {ordenables.length > 0 && (
        <label className="ui-tabla__orden-movil">
          <span>{t('Ordenar por')}</span>
          <select value={orden ? `${orden.clave}:${orden.dir}` : ''} onChange={(e) => {
            const [clave, dir] = e.target.value.split(':')
            if (clave) onOrdenar({ clave, dir })
          }}>
            {!orden && <option value="">—</option>}
            {ordenables.flatMap(c => [
              <option key={`${c.clave}:asc`} value={`${c.clave}:asc`}>{t('{{columna}} (ascendente)', { columna: tx(c.etiqueta) })}</option>,
              <option key={`${c.clave}:desc`} value={`${c.clave}:desc`}>{t('{{columna}} (descendente)', { columna: tx(c.etiqueta) })}</option>,
            ])}
          </select>
        </label>
      )}
      <table aria-label={tx(etiqueta)}>
        <thead>
          <tr>
            {columnas.map(c => {
              const activo = orden?.clave === c.clave
              const Icono = !activo ? ArrowUpDown : orden.dir === 'asc' ? ArrowUp : ArrowDown
              return (
                <th key={c.clave} scope="col" className={c.alinear === 'fin' ? 'es-fin' : undefined}
                  aria-sort={activo ? (orden.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                  {c.ordenable && onOrdenar
                    ? <button type="button" className="ui-tabla__orden" onClick={() => alternar(c.clave)}>
                        {tx(c.etiqueta)}<Icono size={14} aria-hidden="true" />
                      </button>
                    : tx(c.etiqueta)}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {cargando
            ? [0, 1, 2].map(i => (
                <tr key={i} className="ui-tabla__esqueleto" aria-hidden="true">
                  {columnas.map(c => <td key={c.clave}><span /></td>)}
                </tr>
              ))
            : filas?.map((f, i) => {
                const clave = f[claveFila] ?? i
                const abierta = renderExpansion && expandida === clave
                return (
                  <Fragment key={clave}>
                  <tr className={[onFila && 'es-clicable', (filaActiva === clave || abierta) && 'es-activa', abierta && 'es-abierta'].filter(Boolean).join(' ') || undefined}
                    onClick={onFila ? () => onFila(f) : undefined}
                    aria-expanded={renderExpansion ? !!abierta : undefined}
                    tabIndex={onFila ? 0 : undefined}
                    onKeyDown={onFila ? (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onFila(f) } : undefined}>
                    {columnas.map(c => (
                      <td key={c.clave} data-etiqueta={tx(c.etiqueta)}
                        className={[c.alinear === 'fin' && 'es-fin', c.principal && 'es-principal'].filter(Boolean).join(' ') || undefined}>
                        {c.render ? c.render(f) : (f[c.clave] ?? '—')}
                      </td>
                    ))}
                  </tr>
                  {abierta && (
                    <tr className="ui-tabla__expansion">
                      <td colSpan={columnas.length}>{renderExpansion(f)}</td>
                    </tr>
                  )}
                  </Fragment>
                )
              })}
        </tbody>
      </table>
      {!cargando && !filas?.length && <EstadoVacio titulo={vacio.titulo} accion={vacio.accion}>{vacio.texto}</EstadoVacio>}
    </div>
  )
}

export default Tabla
