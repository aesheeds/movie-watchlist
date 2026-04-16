import MovieCard from './MovieCard'

export default function MovieSearch({ query, setQuery, results, loading, error, isInWatchlist, onSave, onRemove, onSelectMovie }) {
  return (
    <div>
      <div style={styles.searchBar}>
        <input
          style={styles.input}
          type="text"
          placeholder="Search for a movie..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          autoFocus
        />
        {query && (
          <button style={styles.clearBtn} onClick={() => setQuery('')}>✕</button>
        )}
      </div>

      {loading && <p style={styles.status}>Searching...</p>}
      {error && <p style={styles.error}>{error}</p>}
      {!loading && query && results.length === 0 && !error && (
        <p style={styles.status}>No movies found for "{query}"</p>
      )}

      <div style={styles.grid}>
        {results.map(movie => (
          <MovieCard
            key={movie.id}
            movie={movie}
            isSaved={isInWatchlist(movie.id)}
            onSave={onSave}
            onRemove={onRemove}
            onClick={() => onSelectMovie(movie)}
          />
        ))}
      </div>
    </div>
  )
}

const styles = {
  searchBar: {
    position: 'relative',
    marginBottom: '2rem',
  },
  input: {
    width: '100%',
    padding: '0.85rem 3rem 0.85rem 1.25rem',
    borderRadius: '8px',
    border: '1px solid #333',
    background: '#2a2a2a',
    color: '#fff',
    fontSize: '1.1rem',
    outline: 'none',
  },
  clearBtn: {
    position: 'absolute',
    right: '1rem',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: '#aaa',
    cursor: 'pointer',
    fontSize: '1rem',
    padding: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '1.5rem',
  },
  status: {
    color: '#aaa',
    textAlign: 'center',
    margin: '2rem 0',
  },
  error: {
    color: '#ff6b6b',
    textAlign: 'center',
    margin: '2rem 0',
  },
}
