// Selector de idioma de la interfaz (Configuración). Los nombres van en su propio idioma, como es costumbre.
import useIdioma from '../hooks/useIdioma'
import Segmentado from './Segmentado'

const OPCIONES = [
  { valor: 'es', etiqueta: 'Español' },
  { valor: 'en', etiqueta: 'English' },
]

const SelectorIdioma = () => {
  const [idioma, setIdioma] = useIdioma()
  return <Segmentado etiqueta="Idioma" opciones={OPCIONES} valor={idioma} onCambiar={setIdioma} />
}

export default SelectorIdioma
