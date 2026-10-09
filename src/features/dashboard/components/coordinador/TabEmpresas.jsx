// Pestaña Empresas del panel de coordinación: empresas con sus practicantes
import { useMemo, useState } from 'react'
import { IconChevron, IconSearch } from './iconos'

/* ─────────────────────────────────────────────────────────────
   TAB: EMPRESAS
   ───────────────────────────────────────────────────────────── */
export const EmpresaRow = ({ empresa }) => {
  const [open, setOpen] = useState(false)

  return (
    <div className="cdb-empresa">
      <button className="cdb-empresa__header" onClick={() => setOpen(o => !o)}>
        <div className="cdb-empresa__left">
          <span className="cdb-empresa__avatar">
            {(empresa.nombre?.[0] || 'E').toUpperCase()}
          </span>
          <div>
            <p className="cdb-empresa__name">{empresa.nombre || '—'}</p>
            <p className="cdb-empresa__sector">{empresa.sector || empresa.rubro || 'Sin sector'}</p>
          </div>
        </div>
        <div className="cdb-empresa__right">
          {empresa.convenioActivo !== false && (
            <span className="badge badge--green">Convenio activo</span>
          )}
          <IconChevron open={open} />
        </div>
      </button>

      {open && (
        <div className="cdb-empresa__body">
          <div className="cdb-empresa__grid">
            <div className="cdb-empresa__field">
              <span className="cdb-empresa__field-label">RUC</span>
              <span className="cdb-empresa__field-val">{empresa.ruc || '—'}</span>
            </div>
            <div className="cdb-empresa__field">
              <span className="cdb-empresa__field-label">Contacto</span>
              <span className="cdb-empresa__field-val">{empresa.contacto || empresa.email || '—'}</span>
            </div>
            <div className="cdb-empresa__field">
              <span className="cdb-empresa__field-label">Teléfono</span>
              <span className="cdb-empresa__field-val">{empresa.telefono || '—'}</span>
            </div>
            <div className="cdb-empresa__field">
              <span className="cdb-empresa__field-label">Dirección</span>
              <span className="cdb-empresa__field-val">{empresa.direccion || '—'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export const TabEmpresas = ({ empresas, loading }) => {
  const [busqueda, setBusqueda] = useState('')

  const filtradas = useMemo(() => {
    if (!empresas) return []
    const term = busqueda.toLowerCase()
    return !term ? empresas : empresas.filter(e =>
      e.nombre?.toLowerCase().includes(term) ||
      e.sector?.toLowerCase().includes(term) ||
      e.rubro?.toLowerCase().includes(term)
    )
  }, [empresas, busqueda])

  if (loading) return (
    <div className="panel">
      <div className="cv-loading">
        <div className="cv-skeleton" /><div className="cv-skeleton" /><div className="cv-skeleton cv-skeleton--short" />
      </div>
    </div>
  )

  return (
    <div className="panel">
      <div className="panel__header">
        <h3 className="panel__title">Empresas registradas</h3>
        <span className="cdb-table__count">{filtradas.length} empresas</span>
      </div>

      <div className="cdb-search-wrap">
        <span className="cdb-search-icon"><IconSearch /></span>
        <input
          className="cdb-search"
          placeholder="Buscar empresa o sector…"
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
        />
      </div>

      <div className="cdb-empresa-list">
        {filtradas.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem 1rem' }}>
            <p className="empty-state__text">No se encontraron empresas</p>
          </div>
        ) : (
          filtradas.map(e => <EmpresaRow key={e.id} empresa={e} />)
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   TAB: ESTUDIANTES EN RIESGO
   ───────────────────────────────────────────────────────────── */
