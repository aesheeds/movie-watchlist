import MovieCard from './MovieCard'

export default function Watchlist({ watchlist, loading, error, onRemove, onSelectMovie }) {
  if (loading) {
    return <p style={styles.status}>Loading your watchlist...</p>
  }

  if (error) {
    return <p style={styles.error}>{error}</p>
  }

  if (watchlist.length === 0) {
    return (
      <div style={styles.empty}>
        <p style={styles.emptyTitle}>Your watchlist is empty</p>
        <p style={styles.emptySubtitle}>Search for movies and hit + to save them here.</p>
      </div>
    )
  }

  return (
    <div>
      <p style={styles.count}>{watchlist.length} movie{watchlist.length !== 1 ? 's' : ''} saved</p>
      <div style={styles.grid}>
        {watchlist.map(movie => (
          <MovieCard
            key={movie.movie_id}
            movie={movie}
            isSaved={true}
            onRemove={onRemove}
            onClick={() => onSelectMovie(movie)}
          />
        ))}
      </div>
    </div>
  )
}

const styles = {
  status: {
    color: '#aaa',
    textAlign: 'center',
    marginTop: '4rem',
  },
  error: {
    color: '#ff6b6b',
    textAlign: 'center',
    marginTop: '4rem',
  },
  empty: {
    textAlign: 'center',
    marginTop: '6rem',
  },
  emptyTitle: {
    color: '#fff',
    fontSize: '1.2rem',
    margin: '0 0 0.5rem',
  },
  emptySubtitle: {
    color: '#666',
    fontSize: '0.95rem',
    margin: 0,
  },
  count: {
    color: '#888',
    fontSize: '0.9rem',
    marginBottom: '1.5rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '1.5rem',
  },
}
