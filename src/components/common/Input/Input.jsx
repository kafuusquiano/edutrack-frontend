// Componente Input
const Input = ({
  label,
  name,
  type      = 'text',
  value,
  onChange,
  placeholder = '',
  error       = '',
  disabled    = false,
  required    = false,
}) => (
  <div className="flex flex-col gap-1">
    {label && (
      <label className="text-sm font-medium text-slate-600">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={`
        w-full border rounded-lg px-4 py-2.5 text-sm outline-none transition
        focus:ring-2 focus:ring-blue-400
        disabled:bg-slate-100 disabled:cursor-not-allowed
        ${error ? 'border-red-400 bg-red-50' : 'border-slate-300'}
      `}
    />
    {error && <p className="text-red-500 text-xs">{error}</p>}
  </div>
)

export default Input