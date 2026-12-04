import { Link } from 'react-router-dom'
import VhsTape from '../components/vhs/VhsTape.jsx'
import { POINT_EXAMPLES, pointsAt } from '../utils/scoring.js'

// Cintas decorativas del inicio: los tipos de contenido (no son títulos reales, no adelantan nada).
const HERO_TAPES = [
  { title: 'Películas', scheme: 0 },
  { title: 'Banda sonora', scheme: 1 },
  { title: 'Series', scheme: 2 },
  { blank: true },
  { title: 'Anime', scheme: 3 },
  { title: 'Videojuegos', scheme: 4 },
  { blank: true },
]

// Los tres modos, presentados desde el inicio.
const MODES = [
  { to: '/jugar/popurri', num: '01', name: 'Popurrí', text: 'El juego del día: las mismas 10 canciones para todos. Suma al ranking.' },
  { to: '/jugar', num: '02', name: 'Por contenido', text: 'Películas, series, anime o videojuegos: 10 canciones al azar.' },
  { to: '/jugar/tranqui', num: '03', name: 'Tranqui', text: 'Sin escribir: elegís entre 4 opciones mientras suena.' },
]

// Pantalla de inicio. Los efectos de scroll están en index.css (.hero-card y .on-scroll).
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-card">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="rec-dot" aria-hidden="true" /> REC · Videoclub de bandas sonoras
            </p>
            <h1>
              Adiviná
              <br />
              la música
            </h1>
            <p>Unos segundos de una canción. ¿De qué película, serie o videojuego es?</p>
            <Link to="/jugar" className="btn btn-primary">
              Jugar ahora
            </Link>
          </div>
          <div className="hero-tapes" aria-hidden="true">
            {HERO_TAPES.map((t, i) => (
              <VhsTape
                key={i}
                id={`hero-${i}`}
                title={t.title}
                state={t.blank ? 'blank' : 'recorded'}
                colorScheme={t.blank ? undefined : t.scheme}
              />
            ))}
          </div>
        </div>
        <div className="scroll-cue" aria-hidden="true" />
      </section>

      <section className="home-section">
        <div className="on-scroll">
          <p className="eyebrow">Cómo funciona</p>
          <h2>Cuanto antes la sacás, más sumás</h2>
        </div>
        <ul className="tiles on-scroll">
          {POINT_EXAMPLES.map((seconds) => (
            <li key={seconds} className="tile">
              <strong>{seconds} seg</strong>
              <span>{pointsAt(seconds)} puntos</span>
            </li>
          ))}
        </ul>
        <p className="muted on-scroll">
          Cada día hay 10 canciones nuevas. Si te perdiste algún día, lo podés jugar después por la mitad de
          puntos.
        </p>
      </section>

      <section className="home-section">
        <div className="on-scroll">
          <p className="eyebrow">Tres formas de jugar</p>
          <h2>Elegí tu cinta</h2>
        </div>
        <ul className="mode-strip on-scroll">
          {MODES.map((m) => (
            <li key={m.num}>
              <Link to={m.to} className="mode-tile">
                <span className="mode-num">{m.num}</span>
                <strong>{m.name}</strong>
                <span className="muted">{m.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section">
        <div className="card cta-card on-scroll">
          <p className="eyebrow">¿Listo?</p>
          <h2>Bandas sonoras que conocés de memoria</h2>
          <p className="muted">De Pixar a The Last of Us, pasando por Stranger Things y El Señor de los Anillos.</p>
          <Link to="/jugar" className="btn btn-primary">
            Empezar partida
          </Link>
        </div>
      </section>
    </>
  )
}
