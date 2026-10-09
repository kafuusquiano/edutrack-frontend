// src/features/calendario/pages/CalendarioPage.jsx
// Calendario del mes y próximas fechas: avisos, prácticas, informes semanales, convenios y ofertas
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import Loader from '../../../shared/components/Loader/Loader'
import useFetch from '../../../shared/hooks/useFetch'
import { getCalendario } from '../api/calendarioApi'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { rutaDeEnlace } from '../../../config/rutasPorRol'
import '../../../shared/styles/paneles.css'
import './calendario.css'

const TIPOS = {
  AVISO:           { etiqueta: 'Fecha límite', clase: 'aviso' },
  PRACTICA_INICIO: { etiqueta: 'Inicio de práctica', clase: 'inicio' },
  PRACTICA_FIN:    { etiqueta: 'Fin de práctica', clase: 'fin' },
  INFORME:         { etiqueta: 'Informe semanal', clase: 'informe' },
  CONVENIO:        { etiqueta: 'Convenio', clase: 'convenio' },
  OFERTA:          { etiqueta: 'Oferta', clase: 'oferta' },
}
const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const CalendarioPage = () => {
  const { user } = useAuthContext()
  const navigate = useNavigate()
  const [mes, setMes] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })

  // La cuadrícula empieza el lunes de la semana del día 1 y cubre 6 semanas
  const inicio = useMemo(() => { const d = new Date(mes); d.setDate(1 - ((d.getDay() + 6) % 7)); return d }, [mes])
  const fin = useMemo(() => { const d = new Date(inicio); d.setDate(d.getDate() + 41); return d }, [inicio])
  const { data, loading } = useFetch(() => getCalendario(iso(inicio), iso(fin)), [iso(inicio)])

  const porDia = useMemo(() => {
    const mapa = {}
    ;(data || []).forEach(e => { (mapa[e.fecha] ||= []).push(e) })
    return mapa
  }, [data])

  const hoy = iso(new Date())
  const proximos = (data || []).filter(e => e.fecha >= hoy).slice(0, 12)
  const dias = [...Array(42)].map((_, i) => { const d = new Date(inicio); d.setDate(d.getDate() + i); return d })
  const abrir = (e) => { const ruta = rutaDeEnlace(user?.rol, e.enlace); if (ruta) navigate(ruta) }
  const cambiarMes = (delta) => setMes(m => new Date(m.getFullYear(), m.getMonth() + delta, 1))

  return (
    <MainLayout title="Calendario">
      <div className="av-pagina">
        <div className="av-cabecera">
          <div>
            <h2 className="av-cabecera__titulo">Calendario</h2>
            <p className="av-cabecera__sub">Fechas límite, prácticas, informes semanales, convenios y ofertas</p>
          </div>
        </div>

        <div className="cal-layout">
          <section className="cal-mes" aria-label="Mes">
            <header className="cal-mes__cabecera">
              <button type="button" onClick={() => cambiarMes(-1)} aria-label="Mes anterior"><ChevronLeft size={18} /></button>
              <h3>{mes.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })}</h3>
              <button type="button" onClick={() => cambiarMes(1)} aria-label="Mes siguiente"><ChevronRight size={18} /></button>
            </header>
            {loading ? <Loader /> : (
              <div className="cal-grilla" role="grid">
                {DIAS.map(d => <div key={d} className="cal-grilla__dia-semana" role="columnheader">{d}</div>)}
                {dias.map(d => {
                  const clave = iso(d)
                  const eventos = porDia[clave] || []
                  const fuera = d.getMonth() !== mes.getMonth()
                  return (
                    <div key={clave} role="gridcell"
                      className={`cal-celda${fuera ? ' cal-celda--fuera' : ''}${clave === hoy ? ' cal-celda--hoy' : ''}`}>
                      <span className="cal-celda__numero">{d.getDate()}</span>
                      {eventos.slice(0, 3).map((e, i) => (
                        <button key={i} type="button" className={`cal-evento cal-evento--${TIPOS[e.tipo]?.clase}`}
                          onClick={() => abrir(e)} title={`${e.titulo}${e.detalle ? ` · ${e.detalle}` : ''}`}>
                          {e.titulo}
                        </button>
                      ))}
                      {eventos.length > 3 && <span className="cal-celda__mas">+{eventos.length - 3}</span>}
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          <aside className="cal-proximos" aria-label="Próximas fechas">
            <h3>Próximas fechas</h3>
            {proximos.length === 0 ? <p className="cal-vacio">Nada pendiente en este periodo.</p> : (
              <ul>
                {proximos.map((e, i) => (
                  <li key={i}>
                    <button type="button" className="cal-proximo" onClick={() => abrir(e)} disabled={!e.enlace}>
                      <span className={`cal-punto cal-evento--${TIPOS[e.tipo]?.clase}`} aria-hidden="true" />
                      <span className="cal-proximo__texto">
                        <strong>{e.titulo}</strong>
                        <span>{new Date(`${e.fecha}T00:00`).toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' })}
                          {' · '}{TIPOS[e.tipo]?.etiqueta}{e.detalle ? ` · ${e.detalle}` : ''}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <ul className="cal-leyenda" aria-label="Leyenda">
              {Object.entries(TIPOS).map(([k, t]) => (
                <li key={k}><span className={`cal-punto cal-evento--${t.clase}`} aria-hidden="true" />{t.etiqueta}</li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </MainLayout>
  )
}

export default CalendarioPage
