// src/shared/context/NotificationContext.jsx
import { createContext, useContext, useState } from 'react'
import '../components/Toast/Toast.css'

const NotificationContext = createContext(null)

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([])

  const addNotification = (message, type = 'success') => {
    const id = Date.now() + Math.random()
    setNotifications(prev =>
      prev.some(n => n.message === message && n.type === type) ? prev : [...prev, { id, message, type }])
    setTimeout(() => removeNotification(id), 4000)
  }

  const removeNotification = (id) =>
    setNotifications(prev => prev.filter(n => n.id !== id))

  const success = (msg) => addNotification(msg, 'success')
  const error   = (msg) => addNotification(msg, 'error')
  const info    = (msg) => addNotification(msg, 'info')

  return (
    <NotificationContext.Provider value={{ notifications, success, error, info, removeNotification }}>
      {children}

      {/* Toast container */}
      <div className="toast-container">
        {notifications.map(n => (
          <div key={n.id} className={`toast toast--${n.type}`}>
            <span className="toast__msg">{n.message}</span>
            <button className="toast__close" onClick={() => removeNotification(n.id)}>✕</button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  )
}

export const useNotification = () => useContext(NotificationContext)