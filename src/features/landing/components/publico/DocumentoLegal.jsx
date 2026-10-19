// Página legal (privacidad, términos): cabecera marina, índice a la izquierda y secciones numeradas
import PaginaPublica from './PaginaPublica'
import './documentoLegal.css'

const DocumentoLegal = ({ titulo, fecha, intro, secciones }) => (
  <PaginaPublica titulo={titulo}>
    <header className="pub-cabecera">
      <div className="pub-contenedor">
        <p className="pub-cabecera__rotulo">Legal</p>
        <h1 className="pub-cabecera__titulo">{titulo}</h1>
        <p className="pub-cabecera__texto">{intro}</p>
        <p className="leg-fecha">{fecha.etiqueta} <strong>{fecha.valor}</strong></p>
      </div>
    </header>
    <div className="pub-contenedor pub-cuerpo leg">
      <nav className="leg-indice" aria-label="Índice">
        <p className="leg-indice__titulo">Contenido</p>
        <ol>{secciones.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ol>
      </nav>
      <div className="leg-texto">
        {secciones.map(s => (
          <section key={s.id} id={s.id} className="leg-seccion">
            <h2>{s.title}</h2>
            {s.content && <p>{s.content.trim().replace(/\s+/g, ' ')}</p>}
            {s.list && <ul>{s.list.map(item => <li key={item}>{item}</li>)}</ul>}
            {s.note && <p className="leg-nota">{s.note}</p>}
          </section>
        ))}
      </div>
    </div>
  </PaginaPublica>
)

export default DocumentoLegal
