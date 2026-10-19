// src/features/calendario/pages/CalendarioPage.jsx
// Calendario del mes y próximas fechas: avisos, prácticas, informes semanales, convenios y ofertas
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import useFetch from '../../../shared/hooks/useFetch'
import { getCalendario } from '../api/calendarioApi'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { rutaDeEnlace } from '../../../config/rutasPorRol'
import { Boton, EncabezadoPagina, EstadoError, Panel } from '../../../shared/ui'
import './calendario.css'
import { localeActual, t } from '../../../shared/i18n'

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
const fechaLarga = (d) => d.toLocaleDateString(localeActual(), { weekday: 'long', day: 'numeric', month: 'long' })

const CalendarioPage = () => {
  const { user } = useAuthContext()
  const navigate = useNavigate()
  const [mes, setMes] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })

  // La cuadrícula empieza el lunes de la semana del día 1 y cubre 6 semanas
  const inicio = useMemo(() => { const d = new Date(mes); d.setDate(1 - ((d.getDay() + 6) % 7)); return d }, [mes])
  const fin = useMemo(() => { const d = new Date(inicio); d.setDate(d.getDate() + 41); return d }, [inicio])
  const { data, loading, error, refetch } = useFetch(() => getCalendario(iso(inicio), iso(fin)), [iso(inicio)], { silencioso: true })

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
  const irAHoy = () => { const d = new Date(); setMes(new Date(d.getFullYear(), d.getMonth(), 1)) }
  const esEsteMes = mes.getMonth() === new Date().getMonth() && mes.getFullYear() === new Date().getFullYear()
  const nombreMes = mes.toLocaleDateString(localeActual(), { month: 'long', year: 'numeric' })

  return (
    <MainLayout title="Calendario">
      <div className="cal">
        <EncabezadoPagina titulo="Calendario" descripcion="Fechas límite, prácticas, informes semanales, convenios y ofertas." />

        <div className="cal-layout">
          <Panel className="cal-mes" aria-label={t('Calendario de {{mes}}', { mes: nombreMes })}>
            <header className="cal-mes__cabecera">
              <h2 className="cal-mes__titulo" aria-live="polite">{nombreMes}</h2>
              <div className="cal-mes__nav">
                {!esEsteMes && <Boton tamano="sm" variante="fantasma" onClick={irAHoy}>Hoy</Boton>}
                <Boton tamano="sm" variante="secundario" icono={ChevronLeft} onClick={() => cambiarMes(-1)} aria-label={t('Mes anterior')} />
                <Boton tamano="sm" variante="secundario" icono={ChevronRight} onClick={() => cambiarMes(1)} aria-label={t('Mes siguiente')} />
              </div>
            </header>
            {error && !data ? <EstadoError onReintentar={refetch}>{error}</EstadoError> : (
              <div className={`cal-grilla${loading ? ' es-cargando' : ''}`} aria-busy={loading || undefined}>
                {DIAS.map(d => <div key={d} className="cal-grilla__dia-semana" aria-hidden="true">{t(d)}</div>)}
                {dias.map(d => {
                  const clave = iso(d)
                  const eventos = porDia[clave] || []
                  const fuera = d.getMonth() !== mes.getMonth()
                  return (
                    <div key={clave} className={`cal-celda${fuera ? ' es-fuera' : ''}${clave === hoy ? ' es-hoy' : ''}`}>
                      <span className="cal-celda__numero" aria-hidden="true">{d.getDate()}</span>
                      {eventos.length > 0 && <span className="ds-oculto">{fechaLarga(d)}{clave === hoy ? ` (${t('hoy')})` : ''}:</span>}
                      {eventos.slice(0, 3).map((e, i) => {
                        const titulo = `${t(TIPOS[e.tipo]?.etiqueta)} · ${t(e.titulo)}${e.detalle ? ` · ${e.detalle}` : ''}`
                        const contenido = <><span className="ds-oculto">{t(TIPOS[e.tipo]?.etiqueta)}: </span>{t(e.titulo)}</>
                        return rutaDeEnlace(user?.rol, e.enlace)
                          ? <button key={i} type="button" className={`cal-evento cal-tipo--${TIPOS[e.tipo]?.clase}`} onClick={() => abrir(e)} title={titulo}>{contenido}</button>
                          : <span key={i} className={`cal-evento cal-evento--fijo cal-tipo--${TIPOS[e.tipo]?.clase}`} title={titulo}>{contenido}</span>
                      })}
                      {eventos.length > 3 && <span className="cal-celda__mas">+{eventos.length - 3}<span className="ds-oculto"> {t('más')}</span></span>}
                    </div>
                  )
                })}
              </div>
            )}
          </Panel>

          <Panel className="cal-proximos" titulo="Próximas fechas">
            {loading && !data ? <div className="cal-cargando" role="status" aria-label={t('Cargando fechas')} />
              : proximos.length === 0 ? <p className="cal-vacio">{t('Nada pendiente en este periodo.')}</p> : (
                <ul className="cal-proximos__lista">
                  {proximos.map((e, i) => (
                    <li key={i}>
                      <button type="button" className="cal-proximo" onClick={() => abrir(e)} disabled={!rutaDeEnlace(user?.rol, e.enlace)}>
                        <span className={`cal-marca cal-tipo--${TIPOS[e.tipo]?.clase}`} aria-hidden="true" />
                        <span className="cal-proximo__texto">
                          <strong>{t(e.titulo)}</strong>
                          <span>{new Date(`${e.fecha}T00:00`).toLocaleDateString(localeActual(), { weekday: 'short', day: 'numeric', month: 'short' })}
                            {' · '}{t(TIPOS[e.tipo]?.etiqueta)}{e.detalle ? ` · ${e.detalle}` : ''}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            <ul className="cal-leyenda" aria-label={t('Leyenda')}>
              {Object.entries(TIPOS).map(([k, tipo]) => (
                <li key={k}><span className={`cal-marca cal-tipo--${tipo.clase}`} aria-hidden="true" />{t(tipo.etiqueta)}</li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </MainLayout>
  )
}

export default CalendarioPage
