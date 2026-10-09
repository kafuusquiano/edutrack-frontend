// Quién leyó un aviso y quién completó lo pedido (solo para quien lo envió)
import { useState } from 'react'
import useFetch from '../../../shared/hooks/useFetch'
import { getDestinatarios } from '../api/avisosApi'
import Loader from '../../../shared/components/Loader/Loader'
import { formatDateTime } from '../../../shared/utils/formatDate'
import '../../../shared/styles/paneles.css'

const FILTROS = [
  { clave: 'todos',     etiqueta: 'Todos',     cumple: () => true },
  { clave: 'sin-leer',  etiqueta: 'Sin leer',  cumple: d => !d.leidoEn },
  { clave: 'pendiente', etiqueta: 'Sin hacer', cumple: d => !d.completadoEn, soloTarea: true },
]

const ListaDestinatarios = ({ aviso }) => {
  const { data, loading } = useFetch(() => getDestinatarios(aviso.id), [aviso.id])
  const [filtro, setFiltro] = useState('todos')
  if (loading) return <Loader />

  const lista = (data || []).filter(FILTROS.find(f => f.clave === filtro).cumple)
  return (
    <div className="av-destinatarios">
      <div className="av-filtros" role="tablist">
        {FILTROS.filter(f => !f.soloTarea || aviso.requiereAccion).map(f => (
          <button key={f.clave} type="button" role="tab" aria-selected={filtro === f.clave}
            className={`av-filtro${filtro === f.clave ? ' av-filtro--activo' : ''}`} onClick={() => setFiltro(f.clave)}>
            {f.etiqueta}
          </button>
        ))}
      </div>
      <ul className="av-destinatarios__lista">
        {lista.map(d => (
          <li key={d.usuarioId} className="av-destinatario">
            <div>
              <p className="av-destinatario__nombre">{d.nombre}</p>
              {d.carrera && <p className="av-destinatario__carrera">{d.carrera}</p>}
            </div>
            <div className="av-destinatario__estado">
              <span className={d.leidoEn ? 'av-ok' : 'av-pendiente'}>
                {d.leidoEn ? `Leído ${formatDateTime(d.leidoEn)}` : 'Sin leer'}
              </span>
              {aviso.requiereAccion && (
                <span className={d.completadoEn ? 'av-ok' : 'av-pendiente'}>{d.completadoEn ? 'Hecho' : 'Sin hacer'}</span>
              )}
            </div>
          </li>
        ))}
        {lista.length === 0 && <li className="av-estudiantes__vacio">Nadie en esta lista</li>}
      </ul>
    </div>
  )
}

export default ListaDestinatarios
