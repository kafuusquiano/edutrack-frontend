// Tarjeta de la práctica activa del estudiante (estado, progreso y fechas)
import { Link } from 'react-router-dom'
import { Clock, Building2, CalendarDays, CheckCircle2, Timer, TrendingUp } from 'lucide-react'
import { getTotalHoras } from '../../../horas'
import useFetch from '../../../../shared/hooks/useFetch'
import { useAuthContext } from '../../../../shared/sesion/AuthContext'
import { formatDate } from '../../../../shared/utils/formatDate'
import { COLOR_ESTADO_SOLICITUD, ETIQUETA_ESTADO_SOLICITUD } from '../../../../config/etiquetas'

/* ─────────────────────────────────────────────────────────────
   CONSTANTES
   ───────────────────────────────────────────────────────────── */
export const BADGE_MOD = COLOR_ESTADO_SOLICITUD

export const ESTADO_LABEL = ETIQUETA_ESTADO_SOLICITUD

/* ─────────────────────────────────────────────────────────────
   TARJETA DE PRÁCTICA ACTIVA
   ───────────────────────────────────────────────────────────── */
export const PracticaActivaCard = ({ solicitud }) => {
  const { data: horasData, loading } = useFetch(() => getTotalHoras(solicitud.id))
  const { user } = useAuthContext()
  // Horas mínimas definidas por la institución del estudiante
  const HORAS_REQ = user?.horasRequeridas ?? 480

  const total = horasData?.total ?? 0
  const pct       = Math.min(Math.round((total / HORAS_REQ) * 100), 100)
  const restantes = Math.max(HORAS_REQ - total, 0)
  const fillColor = pct >= 100 ? '#10b981' : pct >= 50 ? '#3b82f6' : '#f59e0b'

  return (
    <div className="esd-activa">
      <div className="esd-activa__head">
        <div className="esd-activa__empresa-wrap">
          <div className="esd-activa__empresa-icon">
            <Building2 size={16} strokeWidth={1.75} />
          </div>
          <div>
            <p className="esd-activa__empresa-name">
              {solicitud.empresa?.nombre || 'Empresa'}
            </p>
            <p className="esd-activa__empresa-sub">Práctica en curso</p>
          </div>
        </div>
        <span className={`badge badge--${BADGE_MOD[solicitud.estado]}`}>
          {ESTADO_LABEL[solicitud.estado]}
        </span>
      </div>

      <div className="esd-activa__periodo">
        <CalendarDays size={13} strokeWidth={2} />
        <span>{formatDate(solicitud.fechaInicio)} — {formatDate(solicitud.fechaFin)}</span>
      </div>

      <div className="esd-activa__divider" />

      {loading ? (
        <div className="cv-loading" style={{ padding: 0 }}>
          <div className="cv-skeleton" style={{ height: '2rem' }} />
        </div>
      ) : (
        <>
          <div className="esd-activa__kpis">
            <div className="esd-activa__kpi">
              <Clock size={14} strokeWidth={2} className="esd-activa__kpi-icon esd-activa__kpi-icon--blue" />
              <span className="esd-activa__kpi-val">{total}<span className="esd-activa__kpi-unit">h</span></span>
              <span className="esd-activa__kpi-label">Registradas</span>
            </div>
            <div className="esd-activa__kpi-sep" />
            <div className="esd-activa__kpi">
              <Timer size={14} strokeWidth={2} className="esd-activa__kpi-icon esd-activa__kpi-icon--orange" />
              <span className="esd-activa__kpi-val">{restantes}<span className="esd-activa__kpi-unit">h</span></span>
              <span className="esd-activa__kpi-label">Restantes</span>
            </div>
            <div className="esd-activa__kpi-sep" />
            <div className="esd-activa__kpi">
              <TrendingUp size={14} strokeWidth={2} className="esd-activa__kpi-icon esd-activa__kpi-icon--green" />
              <span className="esd-activa__kpi-val">{pct}<span className="esd-activa__kpi-unit">%</span></span>
              <span className="esd-activa__kpi-label">Completado</span>
            </div>
          </div>

          <div className="esd-activa__bar-wrap">
            <div className="esd-activa__bar">
              <div
                className="esd-activa__bar-fill"
                style={{ width: `${pct}%`, background: fillColor }}
              />
            </div>
            <span className="esd-activa__bar-label">{total} / {HORAS_REQ} hrs</span>
          </div>

          {pct >= 100 ? (
            <p className="esd-activa__caption esd-activa__caption--done">
              <CheckCircle2 size={13} strokeWidth={2.5} />
              ¡Horas completadas! Estás listo para finalizar.
            </p>
          ) : (
            <p className="esd-activa__caption">
              Faltan <strong>{restantes} horas</strong> para completar tu práctica.
            </p>
          )}
        </>
      )}

      <Link to="/estudiante/horas" className="esd-activa__link">
        Ver detalle de horas →
      </Link>
    </div>
  )
}
