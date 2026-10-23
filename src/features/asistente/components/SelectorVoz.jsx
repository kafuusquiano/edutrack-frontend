// Selector de la voz de EduBot: automática, voces del navegador o voces naturales Piper (se descargan una vez).
// Se puede cambiar en cualquier momento; la siguiente respuesta ya usa la voz nueva. «Probar» lee una frase de ejemplo.
import { useCallback, useEffect, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { Boton, Campo } from '../../../shared/ui'
import { t } from '../../../shared/i18n'
import { FRASE_DE_PRUEBA, VOCES_PIPER, VOZ_POR_DEFECTO } from '../config/vozConfig'
import { useDescargaVoz, useVozElegida } from '../hooks/vozElegida'
import { vocesPiperGuardadas } from '../hooks/motorPiper'
import { haySintesis, vocesEnEspanol } from '../hooks/vocesNavegador'
import './SelectorVoz.css'

const SelectorVoz = ({ voz, compacto = false, conAyuda = false }) => {
  const [elegida, elegir] = useVozElegida()
  const descarga = useDescargaVoz()
  const [delNavegador, setDelNavegador] = useState(vocesEnEspanol)
  const [guardadas, setGuardadas] = useState([])

  // La lista de voces del navegador puede llegar después del primer render
  useEffect(() => {
    if (!haySintesis) return undefined
    const actualizar = () => setDelNavegador(vocesEnEspanol())
    actualizar()
    window.speechSynthesis.addEventListener('voiceschanged', actualizar)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', actualizar)
  }, [])

  // Qué voces Piper ya están descargadas: se consulta al abrir el selector o al terminar una descarga
  // (así la librería de Piper no se carga para quien nunca la usa)
  const consultarGuardadas = useCallback(() => { vocesPiperGuardadas().then(setGuardadas) }, [])
  useEffect(() => { if (!descarga && elegida.startsWith('piper:')) consultarGuardadas() }, [descarga, elegida, consultarGuardadas])

  // Una voz del navegador elegida en otro equipo puede no existir aquí: se muestra la automática
  const existe = elegida === VOZ_POR_DEFECTO || elegida.startsWith('piper:')
    || delNavegador.some(v => `nav:${v.voiceURI}` === elegida)
  const valor = existe ? elegida : VOZ_POR_DEFECTO

  const nombrePiper = (id) => VOCES_PIPER.find(v => v.id === id)?.nombre || id
  const estado = descarga
    ? t('Descargando la voz {{nombre}}: {{porcentaje}} %', { nombre: nombrePiper(descarga.id), porcentaje: descarga.porcentaje })
    : voz.preparandoVoz ? t('Preparando la voz…') : ''

  return (
    <div className={`sv${compacto ? ' sv--compacto' : ''}`}>
      <Campo como="select" etiqueta="Voz de EduBot" value={valor} onChange={e => elegir(e.target.value)} onFocus={consultarGuardadas}
        ayuda={conAyuda ? 'Puedes cambiarla cuando quieras. Las voces naturales se descargan una sola vez y se generan en tu navegador.' : undefined}>
        <option value={VOZ_POR_DEFECTO}>{t('Automática (la mejor voz de tu navegador)')}</option>
        {delNavegador.length > 0 && (
          <optgroup label={t('Voces del navegador')}>
            {delNavegador.map(v => <option key={v.voiceURI} value={`nav:${v.voiceURI}`}>{`${v.name} (${v.lang})`}</option>)}
          </optgroup>
        )}
        <optgroup label={t('Voces naturales')}>
          {VOCES_PIPER.map(v => (
            <option key={v.id} value={`piper:${v.id}`}>
              {`${v.nombre} · ${t(v.acento)} · ${guardadas.includes(v.id) ? t('descargada') : t('descarga {{mb}} MB', { mb: v.mb })}`}
            </option>
          ))}
        </optgroup>
      </Campo>
      <div className="sv__acciones">
        <Boton variante="secundario" tamano="sm" icono={Volume2} onClick={() => voz.hablar(t(FRASE_DE_PRUEBA))}
          cargando={voz.preparandoVoz}>Probar voz</Boton>
        <span className="sv__estado" role="status" aria-live="polite">{estado}</span>
      </div>
    </div>
  )
}

export default SelectorVoz
