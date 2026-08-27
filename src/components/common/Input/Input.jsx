// src/components/common/Input/Input.jsx
import './Input.css'

const Input = ({
  label,
  name,
  type        = 'text',
  value,
  onChange,
  placeholder = '',
  error       = '',
  disabled    = false,
  required    = false,
}) => (
  <div className="input-field">
    {label && (
      <label className="input-field__label">
        {label} {required && <span className="input-field__required">*</span>}
      </label>
    )}
    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={`input-field__control ${error ? 'input-field__control--error' : ''}`}
    />
    {error && <p className="input-field__error">{error}</p>}
  </div>
)

export default Input