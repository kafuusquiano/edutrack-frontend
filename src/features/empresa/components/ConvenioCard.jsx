// Tarjeta de resumen de convenio
import { formatDate, diasRestantes } from '../../../utils/formatDate'

const ConvenioCard = ({ convenio }) => {
  const dias  = diasRestantes(convenio.fechaFin)
  const color = dias <= 30 ? 'text-red-600' : dias <= 60 ? 'text-yellow-600' : 'text-green-600'

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-start justify-between mb-3">
        <h4 className="font-semibold text-slate-800">{convenio.descripcion}</h4>
        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">
          VIGENTE
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm text-slate-500">
        <p>Inicio: <span className="font-medium text-slate-700">{formatDate(convenio.fechaInicio)}</span></p>
        <p>Fin: <span className="font-medium text-slate-700">{formatDate(convenio.fechaFin)}</span></p>
      </div>
      <p className={`text-xs font-semibold mt-2 ${color}`}>
        {dias > 0 ? `Vence en ${dias} días` : 'Convenio vencido'}
      </p>
    </div>
  )
}

export default ConvenioCard