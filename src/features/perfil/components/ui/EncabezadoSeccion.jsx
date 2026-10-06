// Título de sección con botones editar / cancelar / guardar
import { Check, Edit2, X } from 'lucide-react'

const EncabezadoSeccion = ({ titulo, editando, guardando, onEditar, onCancelar, onGuardar }) => (
  <div className="perfil__section-header">
    <h3 className="perfil__section-title">{titulo}</h3>
    {onEditar && (!editando ? (
      <button className="perfil__icon-btn" onClick={onEditar}><Edit2 size={14} /></button>
    ) : (
      <div className="perfil__action-row">
        <button className="perfil__icon-btn perfil__icon-btn--cancel" onClick={onCancelar}>
          <X size={14} />
        </button>
        <button className="perfil__icon-btn perfil__icon-btn--save" onClick={onGuardar} disabled={guardando}>
          {guardando ? '…' : <Check size={14} />}
        </button>
      </div>
    ))}
  </div>
)

export default EncabezadoSeccion
