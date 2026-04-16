import { useState, useEffect } from 'react'

const POSTER_BASE = 'https://image.tmdb.org/t/p/w500'

export default function MovieModal({ movie, isSaved, onSave, onRemove, onUpdateReview, onClose }) {
  const tmdbId = movie.movie_id ?? movie.id
  const year = movie.release_date ? movie.release_date.slice(0, 4) : 'N/A'
  const [review, setReview] = useState(movie.review ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  // Keep review text in sync if the parent updates movie.review (e.g. watchlist sync)
  useEffect(() => {
    setReview(movie.review ?? '')
  }, [movie.review])

  // Close on Escape key
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleSaveToggle() {
    setBusy(true)
    if (isSaved) {
      await onRemove(tmdbId)
    } else {
      await onSave(movie)
    }
    setBusy(false)
  }

  async function handleSaveReview() {
    setSaving(true)
    await onUpdateReview(tmdbId, review)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <button style={styles.closeBtn} onClick={onClose}>✕</button>

        <div style={styles.body}>
          <div style={styles.posterCol}>
            {movie.poster_path ? (
              <img
                src={`${POSTER_BASE}${movie.poster_path}`}
                alt={movie.title}
                style={styles.poster}
              />
            ) : (
              <div style={styles.noPoster}>
                <span style={{ fontSize: '3rem' }}>🎬</span>
                <span style={{ color: '#666', fontSize: '0.85rem' }}>Picture not available</span>
              </div>
            )}
          </div>

          <div style={styles.details}>
            <h2 style={styles.title}>{movie.title}</h2>
            <p style={styles.year}>{year}</p>

            <p style={styles.sectionLabel}>Overview</p>
            <p style={styles.overview}>
              {movie.overview || 'No overview available.'}
            </p>

            <div style={styles.watchlistRow}>
              <button
                style={{ ...styles.watchlistBtn, ...(isSaved ? styles.watchlistBtnSaved : {}) }}
                onClick={handleSaveToggle}
                disabled={busy}
              >
                {busy ? '...' : isSaved ? '✓ In Watchlist' : '+ Add to Watchlist'}
              </button>
            </div>

            {isSaved && (
              <div style={styles.reviewSection}>
                <p style={styles.sectionLabel}>Your Review</p>
                <textarea
                  style={styles.textarea}
                  placeholder="Write your thoughts about this movie..."
                  value={review}
                  onChange={e => setReview(e.target.value)}
                  rows={4}
                />
                <button
                  style={styles.saveReviewBtn}
                  onClick={handleSaveReview}
                  disabled={saving}
                >
                  {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Review'}
                </button>
              </div>
            )}

            {!isSaved && (
              <p style={styles.reviewHint}>Add this movie to your watchlist to write a review.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.75)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    padding: '1rem',
  },
  modal: {
    background: '#1c1c1c',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '780px',
    maxHeight: '90vh',
    overflowY: 'auto',
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    background: 'rgba(0,0,0,0.5)',
    border: 'none',
    color: '#fff',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    cursor: 'pointer',
    fontSize: '0.9rem',
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    display: 'flex',
    gap: '2rem',
    padding: '2rem',
  },
  posterCol: {
    flexShrink: 0,
    width: '220px',
  },
  poster: {
    width: '100%',
    borderRadius: '8px',
    display: 'block',
  },
  noPoster: {
    width: '100%',
    aspectRatio: '2/3',
    background: '#2a2a2a',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  },
  details: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    margin: '0 0 0.25rem',
    color: '#fff',
    fontSize: '1.5rem',
    fontWeight: 700,
  },
  year: {
    margin: '0 0 1.25rem',
    color: '#888',
    fontSize: '0.95rem',
  },
  sectionLabel: {
    margin: '0 0 0.4rem',
    color: '#e50914',
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  overview: {
    color: '#ccc',
    fontSize: '0.95rem',
    lineHeight: 1.65,
    margin: '0 0 1.5rem',
  },
  watchlistRow: {
    marginBottom: '1.5rem',
  },
  watchlistBtn: {
    padding: '0.6rem 1.25rem',
    borderRadius: '6px',
    border: '2px solid #555',
    background: 'transparent',
    color: '#aaa',
    fontSize: '0.9rem',
    cursor: 'pointer',
    fontWeight: 600,
  },
  watchlistBtnSaved: {
    borderColor: '#e50914',
    color: '#e50914',
  },
  reviewSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  textarea: {
    width: '100%',
    background: '#2a2a2a',
    border: '1px solid #333',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '0.9rem',
    padding: '0.75rem',
    resize: 'vertical',
    outline: 'none',
    fontFamily: 'inherit',
    lineHeight: 1.5,
    boxSizing: 'border-box',
  },
  saveReviewBtn: {
    alignSelf: 'flex-start',
    padding: '0.5rem 1.25rem',
    borderRadius: '6px',
    border: 'none',
    background: '#e50914',
    color: '#fff',
    fontSize: '0.9rem',
    cursor: 'pointer',
    fontWeight: 600,
  },
  reviewHint: {
    color: '#555',
    fontSize: '0.85rem',
    margin: 0,
  },
}
