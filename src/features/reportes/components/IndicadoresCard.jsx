// Tarjeta de KPIs para el dashboard
const IndicadoresCard = ({ titulo, valor, subtitulo, icon, color = 'bg-blue-50 border-blue-200' }) => (
  <div className={`rounded-xl border p-5 ${color}`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-slate-500 font-medium mb-1">{titulo}</p>
        <p className="text-3xl font-bold text-slate-800">{valor}</p>
        {subtitulo && <p className="text-xs text-slate-400 mt-1">{subtitulo}</p>}
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  </div>
)

export default IndicadoresCard