// Celda de la tabla de practicantes: avatar con inicial, nombre y carrera


/* ── Celda de estudiante con avatar inicial ── */
export const CeldaEstudiante = ({ row }) => {
  const nombre  = row.estudiante?.nombre || '?'
  const inicial = nombre.charAt(0).toUpperCase()
  return (
    <div className="ls-cell-user">
      <div className="prac-avatar">{inicial}</div>
      <div>
        <p className="ls-cell-name">{nombre}</p>
        <p className="ls-cell-secondary">{row.estudiante?.email || ''}</p>
      </div>
    </div>
  )
}
