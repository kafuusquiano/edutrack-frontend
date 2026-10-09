// src/shared/components/Loader/Loader.jsx
import './Loader.css'

const Loader = ({ fullScreen = false, text = 'Cargando...' }) => {
  if (fullScreen) {
    return (
      <div className="loader--fullscreen">
        <div className="loader__spinner loader__spinner--lg" />
        <p className="loader__text--lg">{text}</p>
      </div>
    )
  }
  return (
    <div className="loader--inline">
      <div className="loader__spinner loader__spinner--sm" />
      <p className="loader__text--sm">{text}</p>
    </div>
  )
}

export default Loader