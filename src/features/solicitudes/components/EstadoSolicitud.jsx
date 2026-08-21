// Badge / timeline de estado de solicitud
const ESTADOS = [
  { key: 'PENDIENTE',  label: 'Pendiente',  color: 'bg-yellow-500' },
  { key: 'APROBADA',   label: 'Aprobada',   color: 'bg-blue-500'   },
  { key: 'EN_CURSO',   label: 'En Curso',   color: 'bg-green-500'  },
  { key: 'FINALIZADA', label: 'Finalizada', color: 'bg-slate-400'  },
]

const EstadoSolicitud = ({ estadoActual }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-5">
    <h4 className="text-sm font-semibold text-slate-600 mb-4">Estado de la solicitud</h4>
    <div className="flex items-center gap-2">
      {ESTADOS.map((e, i) => {
        const idx     = ESTADOS.findIndex(x => x.key === estadoActual)
        const reached = i <= idx
        return (
          <div key={e.key} className="flex items-center gap-2 flex-1">
            <div className="flex flex-col items-center flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold
                ${reached ? e.color : 'bg-slate-200'}`}>
                {i + 1}
              </div>
              <p className={`text-xs mt-1 text-center ${reached ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>
                {e.label}
              </p>
            </div>
            {i < ESTADOS.length - 1 && (
              <div className={`h-1 flex-1 rounded ${i < idx ? 'bg-blue-500' : 'bg-slate-200'}`} />
            )}
          </div>
        )
      })}
    </div>
  </div>
)

export default EstadoSolicitud