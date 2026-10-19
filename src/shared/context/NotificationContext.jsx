// src/shared/context/NotificationContext.jsx
// Avisos flotantes (toasts) de éxito, error o información. Se anuncian a lectores de pantalla sin mover el foco.
import { createContext, useContext, useState } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import '../components/Toast/Toast.css'
import { t, tx } from '../i18n'

const NotificationContext = createContext(null)
const ICONO = { success: CircleCheck, error: CircleAlert, info: Info }

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([])

  const addNotification = (message, type = 'success') => {
    const id = Date.now() + Math.random()
    setNotifications(prev =>
      prev.some(n => n.message === message && n.type === type) ? prev : [...prev, { id, message, type }])
    // Los errores quedan más tiempo: suelen pedir leer y actuar
    setTimeout(() => removeNotification(id), type === 'error' ? 7000 : 4000)
  }

  const removeNotification = (id) =>
    setNotifications(prev => prev.filter(n => n.id !== id))

  const success = (msg) => addNotification(msg, 'success')
  const error   = (msg) => addNotification(msg, 'error')
  const info    = (msg) => addNotification(msg, 'info')

  return (
    <NotificationContext.Provider value={{ notifications, success, error, info, removeNotification }}>
      {children}

      <div className="toast-container" aria-live="polite">
        {notifications.map(n => {
          const Icono = ICONO[n.type] || Info
          return (
            <div key={n.id} className={`toast toast--${n.type}`} role={n.type === 'error' ? 'alert' : 'status'}>
              <Icono className="toast__icono" size={18} aria-hidden="true" />
              <span className="toast__msg">{tx(n.message)}</span>
              <button type="button" className="toast__close" onClick={() => removeNotification(n.id)} aria-label={t('Cerrar aviso')}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
    </NotificationContext.Provider>
  )
}

export const useNotification = () => useContext(NotificationContext)
