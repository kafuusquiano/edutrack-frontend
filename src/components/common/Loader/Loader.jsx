// Componente Loader
const Loader = ({ fullScreen = false, text = 'Cargando...' }) => {
  if (fullScreen) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-500 text-sm">{text}</p>
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
      <p className="text-slate-400 text-sm">{text}</p>
    </div>
  )
}

export default Loader