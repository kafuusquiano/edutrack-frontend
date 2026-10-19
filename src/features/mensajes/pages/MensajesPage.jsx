// src/features/mensajes/pages/MensajesPage.jsx
// Chat por práctica: lista de conversaciones + conversación abierta (?solicitud=&canal= en la URL)
import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MessagesSquare } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { ROLES } from '../../../config/constants'
import useConversaciones from '../hooks/useConversaciones'
import ListaConversaciones from '../components/ListaConversaciones'
import ChatConversacion from '../components/ChatConversacion'
import '../components/mensajes.css'
import { t } from '../../../shared/i18n'

const MensajesPage = () => {
  const { user } = useAuthContext()
  const [params, setParams] = useSearchParams()
  const { conversaciones, cargando, marcarAbierta } = useConversaciones()

  const solicitudId = Number(params.get('solicitud')) || null
  const canal = params.get('canal')

  const seleccion = useMemo(() => {
    if (!solicitudId || !canal) return null
    return conversaciones.find(c => c.solicitudId === solicitudId && c.canal === canal)
      // Abierta desde un enlace antes de que cargue la lista
      || { solicitudId, canal, titulo: t('Conversación'), subtitulo: '' }
  }, [conversaciones, solicitudId, canal])

  useEffect(() => {
    if (seleccion) marcarAbierta(seleccion.solicitudId, seleccion.canal)
  }, [seleccion?.solicitudId, seleccion?.canal])

  const seleccionar = (c) => setParams({ solicitud: c.solicitudId, canal: c.canal })
  // Solo el estudiante tiene los dos canales; al resto le basta el nombre del estudiante
  const mostrarCanal = user?.rol === ROLES.ESTUDIANTE

  return (
    <MainLayout title="Mensajes">
      <div className={`msj-pagina${seleccion ? ' msj-pagina--chat' : ''}`}>
        <ListaConversaciones
          conversaciones={conversaciones}
          cargando={cargando}
          seleccion={seleccion}
          onSeleccionar={seleccionar}
          mostrarCanal={mostrarCanal}
        />
        {seleccion ? (
          <ChatConversacion
            key={`${seleccion.solicitudId}-${seleccion.canal}`}
            conversacion={seleccion}
            usuario={user}
            onVolver={() => setParams({})}
          />
        ) : (
          <div className="msj-sin-chat">
            <MessagesSquare size={40} strokeWidth={1.3} aria-hidden="true" />
            <p className="msj-sin-chat__titulo">{t('Elige una conversación')}</p>
            <p className="msj-sin-chat__sub">
              {t(user?.rol === ROLES.ESTUDIANTE
                ? 'Habla con tu coordinación o con tu empresa sobre tu práctica y entrega los documentos que te pidan.'
                : 'Cada práctica tiene su conversación. Desde ella también puedes pedir documentos al estudiante.')}
            </p>
          </div>
        )}
      </div>
    </MainLayout>
  )
}

export default MensajesPage
