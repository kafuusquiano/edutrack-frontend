// src/features/asistente/pages/AsistentePage.jsx
// EduBot a pantalla completa: sugerencias para empezar, voz y reinicio de la conversación
import { useState } from 'react'
import { AudioLines, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { Boton, EncabezadoPagina } from '../../../shared/ui'
import useEdubot from '../hooks/useEdubot'
import ConversacionEdubot from '../components/ConversacionEdubot'
import SelectorVoz from '../components/SelectorVoz'
import './AsistentePage.css'
import { t } from '../../../shared/i18n'

const SUGERENCIAS = [
  '¿Cuál es el estado de mis solicitudes?',
  '¿Cuántas horas llevo registradas?',
  'Quiero registrar 8 horas de hoy',
  '¿Qué documentos tengo subidos?',
]

const BIENVENIDA = '¡Hola! Soy EduBot, tu asistente de EduTrack.\n\nPuedo ayudarte a:\n• Consultar tus solicitudes y su estado\n• Ver tus horas registradas\n• Registrar nuevas horas\n• Responder preguntas sobre el sistema o de cultura general (con búsqueda en Google)\n• Conversar por voz: pulsa el botón de ondas y háblame\n\n¿En qué te puedo ayudar hoy?'

const AsistentePage = () => {
  const bot = useEdubot({ bienvenida: BIENVENIDA, textoError: 'Ocurrió un error al conectar con el asistente. Intenta de nuevo.' })
  const { voz } = bot
  const [verVoces, setVerVoces] = useState(false)

  return (
    <MainLayout title="Asistente IA">
      <div className="asp">
        <EncabezadoPagina titulo="EduBot"
          descripcion={voz.modoVoz ? 'Modo voz activo: leerá sus respuestas en voz alta.' : 'Tu asistente para consultar y registrar lo de tu práctica o preguntarle lo que quieras, por texto o por voz. Lo que puede ver se configura en Configuración.'}
          acciones={<>
            {voz.soportado && (
              <Boton variante="secundario" icono={voz.modoVoz ? Volume2 : VolumeX} onClick={voz.toggleModoVoz} aria-pressed={voz.modoVoz}>
                {t(voz.modoVoz ? 'Voz activada' : 'Voz desactivada')}
              </Boton>
            )}
            {voz.soportado && (
              <Boton variante="secundario" icono={AudioLines} onClick={() => setVerVoces(v => !v)} aria-expanded={verVoces}>Elegir voz</Boton>
            )}
            <Boton variante="secundario" icono={RotateCcw} onClick={() => bot.limpiar('Chat reiniciado. ¿En qué te puedo ayudar?')}>Reiniciar</Boton>
          </>} />

        <section className="asp-chat" aria-label={t('Conversación con EduBot')}>
          {verVoces && <SelectorVoz voz={voz} compacto conAyuda />}
          <ConversacionEdubot bot={bot} sugerencias={SUGERENCIAS} filas={2} placeholder="Escribe tu mensaje (Enter para enviar)" />
        </section>
      </div>
    </MainLayout>
  )
}

export default AsistentePage
