// Funcionalidades en una cuadrícula de tamaños distintos. Cada pieza lleva una mini interfaz hecha con los mismos
// estilos del sistema (no son capturas ni datos reales: son ejemplos decorativos, ocultos a lectores de pantalla).
import { BarChart3, Check, ClipboardCheck, Clock3, FileCheck2, Handshake, MessagesSquare, Play, QrCode, X } from 'lucide-react'

const Mini = ({ children, className = '' }) => <div className={`lnd-mini ${className}`} aria-hidden="true">{children}</div>

// QR decorativo de 15 × 15: los tres cuadros de posición y módulos repartidos con un patrón fijo
const LADO = 15
const enCuadro = (f, c) => [[0, 0], [0, LADO - 5], [LADO - 5, 0]].some(([y, x]) => f >= y && f < y + 5 && c >= x && c < x + 5)
const QR = Array.from({ length: LADO * LADO }, (_, i) => {
  const f = Math.floor(i / LADO), c = i % LADO
  for (const [y, x] of [[0, 0], [0, LADO - 5], [LADO - 5, 0]]) {
    if (f >= y && f < y + 5 && c >= x && c < x + 5) {
      const dy = f - y, dx = c - x
      return dy === 0 || dy === 4 || dx === 0 || dx === 4 || (dy === 2 && dx === 2) ? '1' : '0'
    }
  }
  if (enCuadro(f - 1, c) || enCuadro(f, c - 1) || enCuadro(f - 1, c - 1)) return '0'
  return (f * 7 + c * 13 + f * c * 3) % 5 < 2 ? '1' : '0'
}).join('')

const Bento = () => (
  <ul className="lnd-bento">
    <li className="lnd-pieza lnd-pieza--horas" data-aparecer-hijo>
      <div className="lnd-pieza__texto">
        <Clock3 size={22} aria-hidden="true" />
        <h3>Horas que valen</h3>
        <p>El estudiante registra cada jornada; el supervisor aprueba o rechaza con motivo. El avance solo cuenta lo aprobado.</p>
      </div>
      <Mini className="lnd-mini--horas">
        <div className="lnd-mini__progreso"><strong>412</strong> / 480 h aprobadas<span><i style={{ width: '86%' }} /></span></div>
        <ul>
          <li><span>Lun 12 · 8 h</span><em className="ok"><Check size={12} strokeWidth={3} /> Aprobado</em></li>
          <li><span>Mar 13 · 8 h</span><em className="ok"><Check size={12} strokeWidth={3} /> Aprobado</em></li>
          <li><span>Mié 14 · 6 h</span><em className="pend"><Clock3 size={12} strokeWidth={2.6} /> Pendiente</em></li>
          <li><span>Jue 15 · 9 h</span><em className="mal"><X size={12} strokeWidth={3} /> Rechazado</em></li>
        </ul>
      </Mini>
    </li>

    <li className="lnd-pieza" data-aparecer-hijo>
      <div className="lnd-pieza__texto">
        <ClipboardCheck size={22} aria-hidden="true" />
        <h3>Plan y bitácora</h3>
        <p>Plan aprobado al inicio e informes semanales revisados por la empresa.</p>
      </div>
      <Mini className="lnd-mini--semanas">
        {['Semana 1', 'Semana 2', 'Semana 3'].map((s, i) => <span key={s} className={i < 2 ? 'hecha' : ''}>{i < 2 && <Check size={12} strokeWidth={3} />}{s}</span>)}
      </Mini>
    </li>

    <li className="lnd-pieza" data-aparecer-hijo>
      <div className="lnd-pieza__texto">
        <MessagesSquare size={22} aria-hidden="true" />
        <h3>Chat y avisos</h3>
        <p>Cada práctica tiene su conversación; los avisos llevan archivos y videos.</p>
      </div>
      <Mini className="lnd-mini--chat">
        <span className="otro">¿Subiste el informe de la semana 3?</span>
        <span className="yo">Listo, ya está en la bitácora.</span>
        <span className="video"><Play size={12} fill="currentColor" /> Inducción.mp4</span>
      </Mini>
    </li>

    <li className="lnd-pieza" data-aparecer-hijo>
      <div className="lnd-pieza__texto">
        <Handshake size={22} aria-hidden="true" />
        <h3>Convenios al día</h3>
        <p>Sin convenio vigente no hay prácticas. Alertas antes de que venzan y renovación en un clic.</p>
      </div>
      <Mini className="lnd-mini--convenio"><span>Convenio marco 2026</span><em>Vence en 21 días</em></Mini>
    </li>

    <li className="lnd-pieza" data-aparecer-hijo>
      <div className="lnd-pieza__texto">
        <BarChart3 size={22} aria-hidden="true" />
        <h3>Riesgo y reportes</h3>
        <p>Quién va atrasado y por qué, por carrera y por empresa.</p>
      </div>
      <Mini className="lnd-mini--barras">{[72, 54, 88, 40, 64].map((h, i) => <i key={i} style={{ height: `${h}%` }} className={h < 50 ? 'riesgo' : ''} />)}</Mini>
    </li>

    <li className="lnd-pieza lnd-pieza--constancia" data-aparecer-hijo>
      <div className="lnd-pieza__texto">
        <FileCheck2 size={22} aria-hidden="true" />
        <h3>Constancia verificable</h3>
        <p>Al cerrar la práctica se emite una constancia con código y QR. Un empleador la comprueba sin llamar a nadie.</p>
      </div>
      <Mini className="lnd-mini--constancia">
        <div className="lnd-mini__qr">{[...QR].map((c, i) => <i key={i} className={c === '1' ? 'on' : ''} />)}</div>
        <div><strong>Constancia de prácticas</strong><span>K7Q2-9XMP-4TRA</span><em><QrCode size={12} /> Verificada</em></div>
      </Mini>
    </li>
  </ul>
)

export default Bento
