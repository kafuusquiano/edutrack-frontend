// src/components/common/Button/Button.jsx
import './Button.css'

const Button = ({
  children,
  onClick,
  type      = 'button',
  variant   = 'primary',
  size      = 'md',
  disabled  = false,
  fullWidth = false,
  className = '',
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={[
      'btn',
      `btn--${variant}`,
      `btn--${size}`,
      fullWidth ? 'btn--full' : '',
      className,
    ].filter(Boolean).join(' ')}
  >
    {children}
  </button>
)

export default Button