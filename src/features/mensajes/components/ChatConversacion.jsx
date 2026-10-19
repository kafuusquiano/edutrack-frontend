// Chat abierto: cabecera, mensajes por día, "escribiendo…", caja de texto y panel de documentos
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, FolderCheck, Lock, Users } from 'lucide-react'
import useChat from '../hooks/useChat'
import { Avatar, Boton } from '../../../shared/ui'
import Mensaje from './Mensaje'
import Compositor from './Compositor'
import PanelDocumentos from './PanelDocumentos'
import { useNotification } from '../../../shared/context/NotificationContext'
import { dia, mismoDiaIso } from '../utils/fechas'
import './mensajes.css'
import { t } from '../../../shared/i18n'

const ChatConversacion = ({ conversacion, usuario, onVolver }) => {
  const { solicitudId, canal } = conversacion
  const { error } = useNotification()
  const chat = useChat(solicitudId, canal, usuario.id)
  const [panelAbierto, setPanelAbierto] = useState(() => window.innerWidth >= 1280)
  const [, setTic] = useState(0)
  const zona = useRef(null)
  const alFinal = useRef(true)
  const alturaPrevia = useRef(null)

  // Refresca cada 30 s para que desaparezca "editar/eliminar" al pasar los 5 minutos
  useEffect(() => {
    const t = setInterval(() => setTic(n => n + 1), 30_000)
    return () => clearInterval(t)
  }, [])

  // Mantiene la vista abajo con mensajes nuevos, y en su sitio al cargar anteriores
  useLayoutEffect(() => {
    const el = zona.current
    if (!el) return
    if (alturaPrevia.current != null) {
      el.scrollTop = el.scrollHeight - alturaPrevia.current
      alturaPrevia.current = null
    } else if (alFinal.current) {
      el.scrollTop = el.scrollHeight
    }
  }, [chat.mensajes, chat.escribiendo.length])

  const alDesplazar = () => {
    const el = zona.current
    alFinal.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80
    if (el.scrollTop < 60 && chat.hayMas && !chat.cargandoMas) {
      alturaPrevia.current = el.scrollHeight
      chat.cargarAnteriores()
    }
  }

  const conAviso = (accion) => async (...args) => {
    try {
      return await accion(...args)
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo completar la acción')
      return undefined
    }
  }

  const info = chat.info || conversacion
  const soloLectura = info.soloLectura
  const esEstudiante = usuario.rol === 'ESTUDIANTE'
  const participantes = chat.info?.participantes || []

  return (
    <div className="msj-chat-envoltura">
      <section className="msj-chat" aria-label={t('Conversación con {{nombre}}', { nombre: info.titulo })}>
        <header className="msj-chat__cabecera">
          <Boton tamano="sm" variante="fantasma" icono={ArrowLeft} className="msj-chat__volver" onClick={onVolver} aria-label="Volver a la lista" />
          <Avatar nombre={info.titulo} foto={info.fotoPerfil} tamano="md" decorativo />
          <div className="msj-chat__titulos">
            {esEstudiante && (
              <span className="msj-chat__canal"><span className={`msj-canal msj-canal--${canal}`}>{t(canal === 'EMPRESA' ? 'Empresa' : 'Coordinación')}</span></span>
            )}
            <h2>{t(info.titulo)}</h2>
            <p title={participantes.map(p => p.nombre).join(', ')}>
              {t(info.subtitulo)}
              {participantes.length > 0 && <span> · <Users size={12} aria-hidden="true" /> {participantes.length}</span>}
            </p>
          </div>
          <Boton tamano="sm" variante="secundario" icono={FolderCheck} className="msj-chat__docs"
            onClick={() => setPanelAbierto(a => !a)} aria-pressed={panelAbierto} aria-label="Documentos de la práctica">
            Documentos
          </Boton>
        </header>

        <div className="msj-chat__mensajes" ref={zona} onScroll={alDesplazar} aria-live="polite">
          {chat.cargando ? (
            <p className="msj-chat__estado">{t('Cargando mensajes…')}</p>
          ) : chat.error ? (
            <p className="msj-chat__estado msj-chat__estado--error">{t(chat.error)}</p>
          ) : chat.mensajes.length === 0 ? (
            <div className="msj-chat__vacio">
              <p><strong>{t('Empieza la conversación')}</strong></p>
              <p>{t(esEstudiante
                ? 'Consulta dudas sobre tu práctica o qué documentos te faltan.'
                : 'Escribe al estudiante o pídele un documento desde el panel de documentos.')}</p>
            </div>
          ) : (
            <>
              {chat.cargandoMas && <p className="msj-chat__estado">{t('Cargando anteriores…')}</p>}
              {chat.mensajes.map((m, i) => {
                const anterior = chat.mensajes[i - 1]
                const nuevoDia = !anterior || !mismoDiaIso(anterior.creadoEn, m.creadoEn)
                const mismoAutor = anterior && !nuevoDia && anterior.autorId === m.autorId && anterior.tipo !== 'SISTEMA'
                return (
                  <Fragment key={m.id}>
                    {nuevoDia && <div className="msj-dia"><span>{dia(m.creadoEn)}</span></div>}
                    <Mensaje
                      mensaje={m}
                      propio={m.autorId === usuario.id && m.tipo !== 'SISTEMA'}
                      mostrarAutor={!mismoAutor}
                      visto={m.id <= chat.vistoHastaId}
                      esEstudiante={esEstudiante}
                      soloLectura={soloLectura}
                      usuarioId={usuario.id}
                      onEditar={conAviso(chat.editar)}
                      onEliminar={conAviso(chat.eliminar)}
                      onEntregar={conAviso(chat.entregar)}
                    />
                  </Fragment>
                )
              })}
            </>
          )}
          {chat.escribiendo.length > 0 && (
            <div className="msj-escribiendo" aria-live="polite">
              <span className="msj-escribiendo__puntos" aria-hidden="true"><i /><i /><i /></span>
              {t(chat.escribiendo.length === 1 ? '{{quien}} está escribiendo…' : '{{quien}} están escribiendo…', { quien: chat.escribiendo.join(', ') })}
            </div>
          )}
        </div>

        {soloLectura ? (
          <div className="msj-cerrado"><Lock size={14} aria-hidden="true" /> {t('La práctica terminó: esta conversación es solo de lectura.')}</div>
        ) : (
          <Compositor onEnviar={chat.enviar} onEscribiendo={chat.avisarEscribiendo} />
        )}
      </section>

      {panelAbierto && (
        <PanelDocumentos
          solicitudId={solicitudId}
          puedeSolicitar={Boolean(chat.info?.puedeSolicitarDocumentos)}
          onSolicitar={chat.pedirDocumento}
          onCerrar={() => setPanelAbierto(false)}
        />
      )}
    </div>
  )
}

export default ChatConversacion
