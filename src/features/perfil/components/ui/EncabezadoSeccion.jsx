// Acciones de una sección del perfil: Editar, o Cancelar y Guardar mientras se edita
import { Check, Pencil } from 'lucide-react'
import { Boton } from '../../../../shared/ui'

const EncabezadoSeccion = ({ editando, guardando, onEditar, onCancelar, onGuardar }) => {
  if (!onEditar) return null
  return !editando ? (
    <Boton tamano="sm" variante="secundario" icono={Pencil} onClick={onEditar}>Editar</Boton>
  ) : (
    <div className="pf-acciones">
      <Boton tamano="sm" variante="secundario" onClick={onCancelar} disabled={guardando}>Cancelar</Boton>
      <Boton tamano="sm" icono={Check} cargando={guardando} onClick={onGuardar}>Guardar</Boton>
    </div>
  )
}

export default EncabezadoSeccion
