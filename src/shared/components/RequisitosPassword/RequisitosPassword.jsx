// src/shared/components/RequisitosPassword/RequisitosPassword.jsx
// Lista que se marca en vivo mientras se escribe una contraseña nueva
import { Check, Circle } from 'lucide-react'
import { REQUISITOS_PASSWORD } from '../../utils/politicaPassword'
import './RequisitosPassword.css'
import { t } from '../../i18n'

const RequisitosPassword = ({ password = '', id }) => (
  <ul className="requisitos-password" id={id} aria-label={t('Requisitos de la contraseña')}>
    {REQUISITOS_PASSWORD.map(r => {
      const ok = r.cumple(password)
      return (
        <li key={r.id} className={`requisitos-password__item${ok ? ' requisitos-password__item--ok' : ''}`}>
          {ok ? <Check size={13} aria-hidden="true" /> : <Circle size={13} aria-hidden="true" />}
          <span>{t(r.texto)}</span>
          <span className="requisitos-password__estado">{ok ? ` (${t('cumplido')})` : ` (${t('pendiente')})`}</span>
        </li>
      )
    })}
  </ul>
)

export default RequisitosPassword
