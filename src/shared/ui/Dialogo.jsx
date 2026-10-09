// Diálogo accesible (role="dialog", foco atrapado, Escape cierra, devuelve el foco al cerrar) y
// ModalConfirmacion, que reemplaza a window.prompt/confirm: pide confirmación y, si hace falta, un motivo.
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import Boton from './Boton'
import Campo from './Campo'
import { Aviso } from './Avisos'
import './Dialogo.css'

const ENFOCABLES = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Diálogos abiertos, el último encima: solo ese atiende el teclado; el desplazamiento del fondo se
// devuelve cuando se cierra el último
const pila = []
let desbordeOriginal = ''

/** tamano: sm (420) | md (560) | lg (760). En móvil se abre como hoja desde abajo. */
export const Dialogo = ({ abierto, onCerrar, titulo, descripcion, children, pie, tamano = 'md', cerrable = true }) => {
  const caja = useRef(null)
  const idTitulo = useId()
  const idDesc = useId()
  // En una ref: si quien lo usa pasa una función nueva en cada render, el efecto no se repite (y el foco no salta)
  const cierre = useRef({ onCerrar, cerrable })
  cierre.current = { onCerrar, cerrable }

  useEffect(() => {
    if (!abierto) return
    const yo = idTitulo
    const previo = document.activeElement
    if (!pila.length) { desbordeOriginal = document.body.style.overflow; document.body.style.overflow = 'hidden' }
    pila.push(yo)
    // Primer campo o, si no hay, la propia caja
    const primero = caja.current?.querySelector('input, textarea, select') || caja.current
    primero?.focus()

    const alTeclear = (e) => {
      if (pila[pila.length - 1] !== yo || !caja.current) return
      if (e.key === 'Escape') {
        e.stopImmediatePropagation()
        e.preventDefault()
        if (cierre.current.cerrable) cierre.current.onCerrar?.()
        return
      }
      if (e.key !== 'Tab') return
      const lista = [...caja.current.querySelectorAll(ENFOCABLES)]
      if (!lista.length) { e.preventDefault(); caja.current.focus(); return }
      const [ini, fin] = [lista[0], lista[lista.length - 1]]
      const dentro = caja.current.contains(document.activeElement)
      if (e.shiftKey && (document.activeElement === ini || !dentro)) { e.preventDefault(); fin.focus() }
      else if (!e.shiftKey && (document.activeElement === fin || !dentro)) { e.preventDefault(); ini.focus() }
    }
    document.addEventListener('keydown', alTeclear, true)
    return () => {
      document.removeEventListener('keydown', alTeclear, true)
      pila.splice(pila.indexOf(yo), 1)
      if (!pila.length) document.body.style.overflow = desbordeOriginal
      previo?.focus?.()
    }
  }, [abierto, idTitulo])

  if (!abierto) return null
  return createPortal(
    <div className="ui-dialogo">
      <div className="ui-dialogo__fondo" onClick={cerrable ? onCerrar : undefined} aria-hidden="true" />
      <div ref={caja} className={`ui-dialogo__caja ui-dialogo__caja--${tamano}`} role="dialog" aria-modal="true"
        aria-labelledby={idTitulo} aria-describedby={descripcion ? idDesc : undefined} tabIndex={-1}>
        <header className="ui-dialogo__cabecera">
          <div>
            <h2 id={idTitulo} className="ui-dialogo__titulo">{titulo}</h2>
            {descripcion && <p id={idDesc} className="ui-dialogo__desc">{descripcion}</p>}
          </div>
          {cerrable && <Boton variante="fantasma" tamano="sm" icono={X} aria-label="Cerrar" onClick={onCerrar} />}
        </header>
        <div className="ui-dialogo__cuerpo">{children}</div>
        {pie && <footer className="ui-dialogo__pie">{pie}</footer>}
      </div>
    </div>,
    document.body,
  )
}

/**
 * Confirmación de una acción. Con pedirMotivo muestra un campo obligatorio (p. ej. rechazar una práctica).
 * onConfirmar(motivo) puede devolver una promesa: el botón queda en "cargando" hasta que termine y, si
 * falla, el diálogo sigue abierto con el mensaje del error.
 */
export const ModalConfirmacion = ({
  abierto, onCerrar, onConfirmar, titulo, mensaje,
  textoConfirmar = 'Confirmar', textoCancelar = 'Cancelar', peligro = false,
  pedirMotivo = false, etiquetaMotivo = 'Motivo', ayudaMotivo, minimoMotivo = 5,
}) => {
  const idForm = useId()
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState('')
  const [fallo, setFallo] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => { if (abierto) { setMotivo(''); setError(''); setFallo(''); setEnviando(false) } }, [abierto])

  const confirmar = async (e) => {
    e.preventDefault()
    if (enviando) return
    const texto = motivo.trim()
    if (pedirMotivo && texto.length < minimoMotivo) {
      setError(`Escribe el motivo (al menos ${minimoMotivo} caracteres). La otra parte lo verá.`)
      return
    }
    setFallo('')
    setEnviando(true)
    try {
      await onConfirmar?.(pedirMotivo ? texto : undefined)
    } catch (err) {
      setFallo(err?.response?.data?.message || err?.message || 'No se pudo completar la acción. Inténtalo de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Dialogo abierto={abierto} onCerrar={onCerrar} cerrable={!enviando} titulo={titulo}
      descripcion={mensaje} tamano="sm"
      pie={<>
        <Boton variante="secundario" onClick={onCerrar} disabled={enviando}>{textoCancelar}</Boton>
        <Boton variante={peligro ? 'peligro' : 'primario'} type="submit" form={idForm} cargando={enviando}>{textoConfirmar}</Boton>
      </>}>
      <form id={idForm} onSubmit={confirmar} noValidate className="ui-dialogo__form">
        {fallo && <Aviso tono="peligro">{fallo}</Aviso>}
        {pedirMotivo && (
          <Campo como="textarea" etiqueta={etiquetaMotivo} requerido value={motivo} error={error} ayuda={ayudaMotivo}
            onChange={(e) => { setMotivo(e.target.value); if (error) setError('') }} maxLength={500} rows={3} />
        )}
      </form>
    </Dialogo>
  )
}
