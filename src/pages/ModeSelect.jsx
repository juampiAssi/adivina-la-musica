import { Link } from 'react-router-dom'
import { CONTENT_TYPES } from '../utils/modes.js'
import { preloadPage } from '../utils/preload.js'

// Primera pantalla de "Jugar": elegir a qué jugar.
// Cada modo es una "cinta" con su número y su color de franja (ver .mode-card en index.css).
export default function ModeSelect() {
  return (
    <section className="modes">
      <div>
        <p className="eyebrow">Elegí tu juego</p>
        <h1>¿A qué jugamos?</h1>
      </div>

      <Link
        to="/jugar/popurri"
        className="card mode-card mode-card--featured"
        onPointerEnter={() => preloadPage('/jugar/popurri')}
      >
        <span className="mode-num" aria-hidden="true">
          01
        </span>
        <p className="eyebrow">
          El juego del día <span className="mode-badge">Hoy</span>
        </p>
        <h2>Popurrí</h2>
        <p className="muted">Las mismas canciones para todos. Suma al ranking y graba cintas en tu estante.</p>
        <span className="mode-cta" aria-hidden="true">
          Jugar →
        </span>
      </Link>

      <div className="card mode-card mode-card--content">
        <span className="mode-num" aria-hidden="true">
          02
        </span>
        <p className="eyebrow">Práctica libre</p>
        <h2>Por contenido</h2>
        <p className="muted">10 canciones al azar de lo que más te guste. No suma al ranking.</p>
        <div className="row">
          {CONTENT_TYPES.map(({ slug, label }) => (
            <Link key={slug} to={`/jugar/contenido/${slug}`} className={`btn tape-chip tape-chip--${slug}`}>
              {label}
            </Link>
          ))}
        </div>
      </div>

      <Link to="/jugar/tranqui" className="card mode-card mode-card--relaxed">
        <span className="mode-num" aria-hidden="true">
          03
        </span>
        <p className="eyebrow">Sin escribir</p>
        <h2>Tranqui</h2>
        <p className="muted">Elegís entre 4 opciones. Ideal para empezar. No suma al ranking.</p>
        <span className="mode-cta" aria-hidden="true">
          Jugar →
        </span>
      </Link>
    </section>
  )
}
