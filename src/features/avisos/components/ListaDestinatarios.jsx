// Quién leyó un aviso y quién completó lo pedido (solo para quien lo envió)
import { useState } from 'react'
import useFetch from '../../../shared/hooks/useFetch'
import { getDestinatarios } from '../api/avisosApi'
import { Avatar, Estado, EstadoError, EstadoVacio, Pestanas } from '../../../shared/ui'
import { formatDateTime } from '../../../shared/utils/formatDate'
import { detallePersona } from '../utils/etiquetas'
import './avisos.css'
import { t } from '../../../shared/i18n'

const FILTROS = [
  { clave: 'todos',     etiqueta: 'Todos',     cumple: () => true },
  { clave: 'sin-leer',  etiqueta: 'Sin leer',  cumple: d => !d.leidoEn },
  { clave: 'pendiente', etiqueta: 'Sin hacer', cumple: d => !d.completadoEn, soloTarea: true },
]

const ListaDestinatarios = ({ aviso }) => {
  const { data, loading, error, refetch } = useFetch(() => getDestinatarios(aviso.id), [aviso.id], { silencioso: true })
  const [filtro, setFiltro] = useState('todos')
  if (error) return <EstadoError onReintentar={refetch}>{error}</EstadoError>
  if (loading) return <div className="avs-cargando" role="status" aria-label={t('Cargando destinatarios')} />

  const todos = data || []
  const filtros = FILTROS.filter(f => !f.soloTarea || aviso.requiereAccion)
  const lista = todos.filter(FILTROS.find(f => f.clave === filtro).cumple)
  return (
    <div className="avs-destinatarios">
      <Pestanas etiqueta="Filtrar destinatarios" valor={filtro} onCambiar={setFiltro}
        opciones={filtros.map(f => ({ valor: f.clave, etiqueta: f.etiqueta, conteo: todos.filter(f.cumple).length }))} />
      {lista.length === 0 ? <EstadoVacio titulo="Nadie en esta lista" /> : (
        <ul className="avs-destinatarios__lista">
          {lista.map(d => (
            <li key={d.usuarioId} className="avs-destinatario">
              <Avatar nombre={d.nombre} tamano="sm" decorativo />
              <span className="avs-destinatario__textos">
                <span className="avs-destinatario__nombre">{d.nombre}</span>
                <span className="avs-destinatario__carrera">{detallePersona(d)}</span>
              </span>
              <span className="avs-destinatario__estado">
                <Estado tono={d.leidoEn ? 'ok' : 'neutro'}>{d.leidoEn ? t('Leído {{fecha}}', { fecha: formatDateTime(d.leidoEn) }) : 'Sin leer'}</Estado>
                {aviso.requiereAccion && <Estado tono={d.completadoEn ? 'ok' : 'pendiente'}>{d.completadoEn ? 'Hecho' : 'Sin hacer'}</Estado>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ListaDestinatarios
