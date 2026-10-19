// Formularios y confirmaciones del sistema, sin ventanas flotantes con fondo oscuro:
//  - Dialogo (modo «sub», dentro del layout con sesión): subpantalla en el área de trabajo, en el lugar de la
//    pantalla, con «Volver a …», título, contenido y botones fijos al pie. La pantalla conserva su estado.
//  - ModalConfirmacion (modo «panel»): panel compacto arriba del contenido; la pantalla queda visible e inactiva.
//  - modo «ventana»: diálogo encima (solo la celebración, o fuera del layout con sesión).
// En todos: Escape cierra (si se puede), el foco entra al abrir y vuelve a donde estaba al cerrar.
// ModalConfirmacion reemplaza a window.prompt/confirm: pide confirmación y, si hace falta, un motivo.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, X } from 'lucide-react'
import Boton from './Boton'
import Campo from './Campo'
import { Aviso } from './Avisos'
import { useSubpantalla } from '../layout/SubpantallaContext'
import { t, tx } from '../i18n'
import './Dialogo.css'

const ENFOCABLES = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Abiertos, el último encima: solo ese atiende Escape. En «ventana», el desplazamiento del fondo se bloquea
// mientras haya alguna y se devuelve al cerrar la última
const pila = []
let ventanas = 0
let desbordeOriginal = ''

/**
 * tamano: sm | md | lg (ancho de lectura). modo: «auto» (subpantalla si hay layout con sesión; si no, ventana),
 * «ventana» o «panel». En móvil, la ventana se abre como hoja desde abajo.
 */
export const Dialogo = ({ abierto, onCerrar, titulo, descripcion, children, pie, tamano = 'md', cerrable = true, modo = 'auto', tono }) => {
  const caja = useRef(null)
  const idTitulo = useId()
  const idDesc = useId()
  const sub = useSubpantalla()
  const tipo = modo === 'ventana' || !sub ? 'ventana' : modo === 'panel' ? 'panel' : 'sub'
  // En una ref: si quien lo usa pasa una función nueva en cada render, el efecto no se repite (y el foco no salta)
  const cierre = useRef({ onCerrar, cerrable })
  cierre.current = { onCerrar, cerrable }

  // Subpantalla o panel: avisa al layout (oculta o desactiva la pantalla) antes de pintar
  useLayoutEffect(() => {
    if (!abierto || tipo === 'ventana') return undefined
    return sub.abrir(tipo)
  }, [abierto, tipo]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!abierto) return undefined
    const yo = idTitulo
    const previo = document.activeElement
    if (tipo === 'ventana') {
      if (!ventanas) { desbordeOriginal = document.body.style.overflow; document.body.style.overflow = 'hidden' }
      ventanas++
    }
    pila.push(yo)
    // Primer campo o, si no hay, el título (subpantalla y panel) o la propia caja
    const enfocar = () => (caja.current?.querySelector('input, textarea, select') || caja.current?.querySelector('h2') || caja.current)
      ?.focus({ preventScroll: true })
    const cuadro = requestAnimationFrame(enfocar)

    const alTeclear = (e) => {
      if (pila[pila.length - 1] !== yo || !caja.current) return
      if (e.key === 'Escape') {
        e.stopImmediatePropagation()
        e.preventDefault()
        if (cierre.current.cerrable) cierre.current.onCerrar?.()
        return
      }
      // Solo la ventana atrapa el foco: en la subpantalla y el panel la pantalla de detrás está oculta o inactiva
      if (e.key !== 'Tab' || tipo !== 'ventana') return
      const lista = [...caja.current.querySelectorAll(ENFOCABLES)]
      if (!lista.length) { e.preventDefault(); caja.current.focus(); return }
      const [ini, fin] = [lista[0], lista[lista.length - 1]]
      const dentro = caja.current.contains(document.activeElement)
      if (e.shiftKey && (document.activeElement === ini || !dentro)) { e.preventDefault(); fin.focus() }
      else if (!e.shiftKey && (document.activeElement === fin || !dentro)) { e.preventDefault(); ini.focus() }
    }
    document.addEventListener('keydown', alTeclear, true)
    return () => {
      cancelAnimationFrame(cuadro)
      document.removeEventListener('keydown', alTeclear, true)
      pila.splice(pila.indexOf(yo), 1)
      if (tipo === 'ventana' && --ventanas === 0) document.body.style.overflow = desbordeOriginal
      // La pantalla vuelve a mostrarse en el siguiente cuadro: entonces se devuelve el foco
      requestAnimationFrame(() => { if (previo?.isConnected) previo.focus?.({ preventScroll: true }) })
    }
  }, [abierto, idTitulo, tipo])

  if (!abierto) return null

  const encabezado = (
    <div className="ui-dialogo__textos">
      <h2 id={idTitulo} className="ui-dialogo__titulo" tabIndex={-1}>{tx(titulo)}</h2>
      {descripcion && <p id={idDesc} className="ui-dialogo__desc">{tx(descripcion)}</p>}
    </div>
  )

  if (tipo !== 'ventana') {
    if (!sub.zona) return null
    const panel = tipo === 'panel'
    return createPortal(
      <section ref={caja} className={`ui-sub ui-sub--${tamano}${panel ? ' ui-sub--panel' : ''}${tono ? ` ui-sub--${tono}` : ''}`}
        role={panel ? 'alertdialog' : 'region'} aria-labelledby={idTitulo} aria-describedby={descripcion ? idDesc : undefined}>
        {!panel && cerrable && (
          <button type="button" className="ui-sub__volver" onClick={onCerrar}>
            <ArrowLeft size={16} aria-hidden="true" /> {sub.titulo ? t('Volver a {{pantalla}}', { pantalla: tx(sub.titulo) }) : t('Volver')}
          </button>
        )}
        <div className="ui-sub__tarjeta">
          <header className="ui-sub__cabecera">
            {encabezado}
            {panel && cerrable && <Boton variante="fantasma" tamano="sm" icono={X} aria-label="Cancelar" onClick={onCerrar} />}
          </header>
          {children && <div className="ui-sub__cuerpo">{children}</div>}
          {pie && <footer className="ui-sub__pie">{pie}</footer>}
        </div>
      </section>,
      sub.zona,
    )
  }

  return createPortal(
    <div className="ui-dialogo">
      <div className="ui-dialogo__fondo" onClick={cerrable ? onCerrar : undefined} aria-hidden="true" />
      <div ref={caja} className={`ui-dialogo__caja ui-dialogo__caja--${tamano}`} role="dialog" aria-modal="true"
        aria-labelledby={idTitulo} aria-describedby={descripcion ? idDesc : undefined} tabIndex={-1}>
        <header className="ui-dialogo__cabecera">
          {encabezado}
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
 * falla, el panel sigue abierto con el mensaje del error.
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
      setError(t('Escribe el motivo (al menos {{minimo}} caracteres). La otra parte lo verá.', { minimo: minimoMotivo }))
      return
    }
    setFallo('')
    setEnviando(true)
    try {
      await onConfirmar?.(pedirMotivo ? texto : undefined)
    } catch (err) {
      setFallo(err?.response?.data?.message || err?.message || t('No se pudo completar la acción. Inténtalo de nuevo.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Dialogo abierto={abierto} onCerrar={onCerrar} cerrable={!enviando} titulo={titulo}
      descripcion={mensaje} tamano="sm" modo="panel" tono={peligro ? 'peligro' : undefined}
      pie={<>
        <Boton variante="secundario" onClick={onCerrar} disabled={enviando}>{textoCancelar}</Boton>
        <Boton variante={peligro ? 'peligro' : 'primario'} type="submit" form={idForm} cargando={enviando}>{textoConfirmar}</Boton>
      </>}>
      {(fallo || pedirMotivo) ? (
        <form id={idForm} onSubmit={confirmar} noValidate className="ui-dialogo__form">
          {fallo && <Aviso tono="peligro">{fallo}</Aviso>}
          {pedirMotivo && (
            <Campo como="textarea" etiqueta={etiquetaMotivo} requerido value={motivo} error={error} ayuda={ayudaMotivo}
              onChange={(e) => { setMotivo(e.target.value); if (error) setError('') }} maxLength={500} rows={3} />
          )}
        </form>
      ) : <form id={idForm} onSubmit={confirmar} noValidate hidden />}
    </Dialogo>
  )
}
