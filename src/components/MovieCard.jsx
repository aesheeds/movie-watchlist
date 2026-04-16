import { useState } from 'react'
import './MovieCard.css'

const POSTER_BASE = 'https://image.tmdb.org/t/p/w342'

export default function MovieCard({ movie, isSaved, onSave, onRemove, onClick }) {
  const [busy, setBusy] = useState(false)
  const year = movie.release_date ? movie.release_date.slice(0, 4) : 'N/A'

  async function handleSaveToggle(e) {
    e.stopPropagation()
    setBusy(true)
    if (isSaved) {
      await onRemove(movie.movie_id ?? movie.id)
    } else {
      await onSave(movie)
    }
    setBusy(false)
  }

  return (
    <div style={{ ...styles.card, cursor: onClick ? 'pointer' : 'default' }} className="movie-card" onClick={onClick}>
      <div style={styles.posterWrapper}>
        {movie.poster_path ? (
          <img
            src={`${POSTER_BASE}${movie.poster_path}`}
            alt={movie.title}
            style={styles.poster}
            loading="lazy"
          />
        ) : (
          <div style={styles.noPoster}>
            <span style={styles.noPosterIcon}>🎬</span>
            <span style={styles.noPosterText}>Picture not available</span>
          </div>
        )}
      </div>

      <div style={styles.info}>
        <div style={styles.titleRow}>
          <p style={styles.title}>{movie.title}</p>
          {(onSave || onRemove) && (
            <button
              style={{ ...styles.saveBtn, ...(isSaved ? styles.saveBtnSaved : {}) }}
              onClick={handleSaveToggle}
              disabled={busy}
              title={isSaved ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              {busy ? '...' : isSaved ? '✓' : '+'}
            </button>
          )}
        </div>
        <p style={styles.year}>{year}</p>
        {movie.overview && (
          <p style={styles.overview}>{movie.overview}</p>
        )}
        {movie.review && (
          <div style={styles.reviewBlock}>
            <span style={styles.reviewLabel}>Your review</span>
            <p style={styles.reviewText}>{movie.review}</p>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  card: {
    borderRadius: '8px',
    overflow: 'hidden',
    background: '#1c1c1c',
    cursor: 'default',
    display: 'flex',
    flexDirection: 'column',
  },
  posterWrapper: {
    aspectRatio: '2 / 3',
    overflow: 'hidden',
    flexShrink: 0,
  },
  poster: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  noPoster: {
    width: '100%',
    height: '100%',
    background: '#2a2a2a',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  },
  noPosterIcon: {
    fontSize: '2rem',
  },
  noPosterText: {
    color: '#666',
    fontSize: '0.8rem',
    textAlign: 'center',
    padding: '0 0.5rem',
  },
  info: {
    padding: '0.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    flexGrow: 1,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '0.5rem',
  },
  title: {
    margin: 0,
    color: '#fff',
    fontSize: '0.9rem',
    fontWeight: 600,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    flexGrow: 1,
    minWidth: 0,
  },
  saveBtn: {
    flexShrink: 0,
    width: '26px',
    height: '26px',
    borderRadius: '50%',
    border: '2px solid #555',
    background: 'transparent',
    color: '#aaa',
    fontSize: '1rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    lineHeight: 1,
  },
  saveBtnSaved: {
    border: '2px solid #e50914',
    color: '#e50914',
  },
  year: {
    margin: 0,
    color: '#888',
    fontSize: '0.8rem',
  },
  overview: {
    margin: '0.25rem 0 0',
    color: '#aaa',
    fontSize: '0.78rem',
    lineHeight: 1.5,
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  reviewBlock: {
    marginTop: '0.6rem',
    borderLeft: '2px solid #e50914',
    paddingLeft: '0.6rem',
  },
  reviewLabel: {
    display: 'block',
    color: '#e50914',
    fontSize: '0.68rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '0.2rem',
  },
  reviewText: {
    margin: 0,
    color: '#ccc',
    fontSize: '0.78rem',
    lineHeight: 1.5,
    fontStyle: 'italic',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
}
