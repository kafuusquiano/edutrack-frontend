// Límite de error por feature: si una pantalla falla al dibujarse, se muestra este aviso en lugar de dejar
// toda la aplicación en blanco. El resto de EduTrack (otras pantallas, la sesión) sigue funcionando.
// Sin dependencias del sistema de diseño (shared/ui): si lo que falló es un componente compartido, esto debe seguir funcionando.
import { Component } from 'react'
import './LimiteDeError.css'
import { t } from '../../i18n'

export default class LimiteDeError extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error(`[EduTrack · ${this.props.feature}]`, error, info?.componentStack)
  }

  reintentar = () => this.setState({ error: null })

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="limite-error" role="alert" data-limite-error={this.props.feature}>
        <div className="limite-error__caja">
          <div className="limite-error__franja">{t('Algo falló')}</div>
          <div className="limite-error__cuerpo">
            <h1 className="limite-error__titulo">{t('Esta sección tuvo un problema')}</h1>
            <p className="limite-error__texto">
              {t('No se pudo mostrar esta pantalla. Puedes reintentar o volver al inicio; tus datos no se han perdido.')}
            </p>
            <div className="limite-error__acciones">
              <button type="button" className="limite-error__btn limite-error__btn--pri" onClick={this.reintentar}>
                {t('Reintentar')}
              </button>
              {/* Recarga completa: tras un error conviene empezar con el estado limpio */}
              <a className="limite-error__btn" href={this.props.inicio || '/'}>{t('Ir al inicio')}</a>
            </div>
          </div>
        </div>
      </div>
    )
  }
}
