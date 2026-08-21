// Contexto global de notificaciones
import { createContext, useContext, useState } from 'react'

const NotificationContext = createContext(null)

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([])

  const addNotification = (message, type = 'success') => {
    const id = Date.now()
    setNotifications(prev => [...prev, { id, message, type }])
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
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map(n => (
          <div
            key={n.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-white text-sm min-w-[280px] animate-pulse
              ${n.type === 'success' ? 'bg-green-600' : ''}
              ${n.type === 'error'   ? 'bg-red-600'   : ''}
              ${n.type === 'info'    ? 'bg-blue-600'  : ''}`}
          >
            <span className="flex-1">{n.message}</span>
            <button onClick={() => removeNotification(n.id)} className="text-white/80 hover:text-white">✕</button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  )
}

export const useNotification = () => useContext(NotificationContext)