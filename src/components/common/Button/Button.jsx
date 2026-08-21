// Componente Button
const VARIANTS = {
  primary:   'bg-blue-700 hover:bg-blue-800 text-white',
  secondary: 'bg-slate-100 hover:bg-slate-200 text-slate-700',
  danger:    'bg-red-600 hover:bg-red-700 text-white',
  success:   'bg-green-600 hover:bg-green-700 text-white',
  outline:   'border border-blue-700 text-blue-700 hover:bg-blue-50',
}

const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2   text-sm',
  lg: 'px-6 py-2.5 text-base',
}

const Button = ({
  children,
  onClick,
  type     = 'button',
  variant  = 'primary',
  size     = 'md',
  disabled = false,
  fullWidth = false,
  className = '',
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`
      ${VARIANTS[variant]} ${SIZES[size]}
      font-semibold rounded-lg transition
      disabled:opacity-50 disabled:cursor-not-allowed
      ${fullWidth ? 'w-full' : ''}
      ${className}
    `}
  >
    {children}
  </button>
)

export default Button