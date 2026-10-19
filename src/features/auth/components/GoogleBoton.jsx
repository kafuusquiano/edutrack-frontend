// Botón de Google a lo ancho de su contenedor (máx. 400 px), dibujado con Google Identity Services.
// google.accounts.id.initialize se llama UNA sola vez en toda la app: GoogleLogin de @react-oauth/google lo
// llamaba en cada montaje (y en desarrollo React monta dos veces), y Google avisaba de «initialize() is called
// multiple times». Al cambiar el ancho solo se vuelve a dibujar el botón. El script lo carga GoogleOAuthProvider.
import { useEffect, useRef, useState } from 'react'
import { useGoogleOAuth } from '@react-oauth/google'

// Una inicialización por client_id; el callback de turno es el del botón visible
let inicializadoPara = null
let alResponder = null

const inicializar = (clientId) => {
  if (inicializadoPara === clientId) return
  window.google.accounts.id.initialize({ client_id: clientId, callback: (respuesta) => alResponder?.(respuesta) })
  inicializadoPara = clientId
}

const GoogleBoton = ({ onSuccess, onError, text = 'signin_with' }) => {
  const { clientId, scriptLoadedSuccessfully } = useGoogleOAuth()
  const caja = useRef(null)
  const boton = useRef(null)
  const [ancho, setAncho] = useState(null)
  // En una ref: el callback de Google siempre llama a la versión actual de onSuccess / onError
  const manejadores = useRef({ onSuccess, onError })
  manejadores.current = { onSuccess, onError }

  useEffect(() => {
    const el = caja.current
    if (!el) return undefined
    const medir = () => setAncho(Math.max(200, Math.min(400, Math.floor(el.clientWidth))))
    medir()
    const obs = new ResizeObserver(medir)
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!scriptLoadedSuccessfully || !ancho || !boton.current || !window.google?.accounts?.id) return
    try {
      inicializar(clientId)
      alResponder = (r) => (r?.credential ? manejadores.current.onSuccess?.(r) : manejadores.current.onError?.())
      boton.current.replaceChildren()
      window.google.accounts.id.renderButton(boton.current, {
        type: 'standard', theme: 'outline', size: 'large', text, shape: 'rectangular',
        logo_alignment: 'left', width: ancho, locale: 'es',
      })
    } catch {
      manejadores.current.onError?.()
    }
  }, [scriptLoadedSuccessfully, ancho, clientId, text])

  return (
    <div ref={caja} className="auth__google-wrap">
      <div ref={boton} />
    </div>
  )
}

export default GoogleBoton
