// Columna izquierda: conversaciones ordenadas por actividad, con búsqueda y no leídos
import { useMemo, useState } from 'react'
import { Lock, MessagesSquare, Search } from 'lucide-react'
import { momentoCorto } from '../utils/fechas'
import './mensajes.css'
import { Avatar, Contador } from '../../../shared/ui'

const CANAL = { COORDINACION: 'Coordinación', EMPRESA: 'Empresa' }

const ListaConversaciones = ({ conversaciones, cargando, seleccion, onSeleccionar, mostrarCanal }) => {
  const [busqueda, setBusqueda] = useState('')

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return q ? conversaciones.filter(c => `${c.titulo} ${c.subtitulo || ''}`.toLowerCase().includes(q)) : conversaciones
  }, [conversaciones, busqueda])

  return (
    <aside className="msj-lista" aria-label="Conversaciones">
      <div className="msj-lista__cabecera">
        <h1 className="msj-lista__titulo">Mensajes</h1>
        <div className="msj-buscar">
          <Search size={14} aria-hidden="true" />
          <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar" aria-label="Buscar conversación" />
        </div>
      </div>

      {cargando ? (
        <div className="msj-lista__estado">Cargando…</div>
      ) : filtradas.length === 0 ? (
        <div className="msj-lista__estado">
          <MessagesSquare size={28} strokeWidth={1.5} aria-hidden="true" />
          <p>{busqueda ? 'Sin resultados' : 'Aún no tienes conversaciones. Aparecerán cuando tengas una práctica.'}</p>
        </div>
      ) : (
        <ul className="msj-lista__items">
          {filtradas.map(c => {
            const activa = seleccion?.solicitudId === c.solicitudId && seleccion?.canal === c.canal
            return (
              <li key={`${c.solicitudId}-${c.canal}`}>
                <button type="button" className={`msj-item${activa ? ' msj-item--activa' : ''}${c.noLeidos ? ' msj-item--nueva' : ''}`}
                  onClick={() => onSeleccionar(c)} aria-current={activa ? 'true' : undefined}>
                  <Avatar nombre={c.titulo} foto={c.fotoPerfil} tamano="md" decorativo />
                  <span className="msj-item__cuerpo">
                    <span className="msj-item__fila">
                      <span className="msj-item__titulo">{c.titulo}</span>
                      <span className="msj-item__hora">{momentoCorto(c.ultimoMensajeEn)}</span>
                    </span>
                    <span className="msj-item__fila">
                      <span className="msj-item__preview">
                        {c.ultimoMensaje || c.subtitulo}
                      </span>
                      <Contador valor={c.noLeidos} etiqueta="sin leer" />
                    </span>
                    <span className="msj-item__etiquetas">
                      {mostrarCanal && <span className={`msj-canal msj-canal--${c.canal}`}>{CANAL[c.canal]}</span>}
                      {c.soloLectura && <span className="msj-etiqueta msj-etiqueta--cerrada"><Lock size={10} aria-hidden="true" /> Cerrada</span>}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </aside>
  )
}

export default ListaConversaciones
