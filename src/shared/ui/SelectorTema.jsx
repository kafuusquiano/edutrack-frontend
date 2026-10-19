// Selector de tema claro / oscuro / sistema. Completo (con texto) en Configuración; compacto (iconos) en el pie.
import { Monitor, Moon, Sun } from 'lucide-react'
import useTema from '../hooks/useTema'
import Segmentado from './Segmentado'

const OPCIONES = [
  { valor: 'claro',   etiqueta: 'Claro',   Icono: Sun },
  { valor: 'oscuro',  etiqueta: 'Oscuro',  Icono: Moon },
  { valor: 'sistema', etiqueta: 'Sistema', Icono: Monitor },
]
// En el pie, el mismo orden que vercel.com: sistema, claro, oscuro
const OPCIONES_COMPACTO = [OPCIONES[2], OPCIONES[0], OPCIONES[1]]

const SelectorTema = ({ compacto = false }) => {
  const [tema, setTema] = useTema()
  return <Segmentado etiqueta="Tema" opciones={compacto ? OPCIONES_COMPACTO : OPCIONES} valor={tema} onCambiar={setTema} compacto={compacto} />
}

export default SelectorTema
