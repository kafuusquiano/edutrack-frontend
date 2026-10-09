// src/shared/components/Table/Table.jsx
import Loader from '../Loader/Loader'
import './Table.css'

const Table = ({ columns, data, loading, emptyMessage = 'No hay datos disponibles' }) => {
  if (loading) return <Loader />

  return (
    <div className="table-wrap">
      <table className="table">
        <thead className="table__head">
          <tr>
            {columns.map(col => (
              <th key={col.key} className="table__th">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data?.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="table__empty">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data?.map((row, i) => (
              <tr key={i} className="table__row">
                {columns.map(col => (
                  <td
                    key={col.key}
                    className="table__td"
                    // ↓ NUEVO: data-label habilita el card layout en mobile via CSS
                    data-label={col.label}
                  >
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default Table