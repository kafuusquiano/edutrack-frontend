// Botón de Google a lo ancho de su contenedor. GoogleLogin pinta un iframe de ancho fijo (máx. 400 px):
// se mide el contenedor y se le pasa ese ancho, así no se sale de la pantalla en móvil.
import { useEffect, useRef, useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'

const GoogleBoton = (props) => {
  const caja = useRef(null)
  const [ancho, setAncho] = useState(null)

  useEffect(() => {
    const el = caja.current
    if (!el) return undefined
    const medir = () => setAncho(Math.max(200, Math.min(400, Math.floor(el.clientWidth))))
    medir()
    const obs = new ResizeObserver(medir)
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={caja} className="auth__google-wrap">
      {ancho && <GoogleLogin key={ancho} width={String(ancho)} shape="rectangular" logo_alignment="left" locale="es" {...props} />}
    </div>
  )
}

export default GoogleBoton
