// Selector de filtro con ícono de flecha
import { ChevronDown } from 'lucide-react'

/* ── Selector con ícono de flecha ── */
export const FilterSelect = ({ value, onChange, options }) => (
  <div className="prac-select-wrap">
    <select className="prac-select" value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
    <ChevronDown size={13} className="prac-select__arrow" strokeWidth={2.5} />
  </div>
)
