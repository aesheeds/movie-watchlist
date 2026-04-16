import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Auth from './components/Auth'
import MovieSearch from './components/MovieSearch'
import Watchlist from './components/Watchlist'
import MovieModal from './components/MovieModal'
import { useWatchlist } from './hooks/useWatchlist'
import { useMovieSearch } from './hooks/useMovieSearch'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('mw_active_tab') ?? 'search')
  const [selectedMovie, setSelectedMovie] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  const { watchlist, loading: watchlistLoading, fetchError: watchlistError, addToWatchlist, removeFromWatchlist, isInWatchlist, updateReview, getWatchlistEntry } =
    useWatchlist(session?.user?.id)

  const { query, setQuery, results, loading: searchLoading, error: searchError } = useMovieSearch()

  const handleCloseModal = useCallback(() => setSelectedMovie(null), [])

  function handleSelectMovie(movie) {
    // Always use the watchlist entry if available so the modal has the review text
    const tmdbId = movie.movie_id ?? movie.id
    const entry = getWatchlistEntry(tmdbId)
    setSelectedMovie(entry ?? movie)
  }

  // Keep selectedMovie in sync with watchlist changes (e.g. after save/remove)
  useEffect(() => {
    if (!selectedMovie) return
    const tmdbId = selectedMovie.movie_id ?? selectedMovie.id
    const entry = getWatchlistEntry(tmdbId)
    if (entry) setSelectedMovie(entry)
  }, [watchlist])

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  if (loading) {
    return (
      <div style={styles.center}>
        <p style={{ color: '#aaa' }}>Loading...</p>
      </div>
    )
  }

  if (!session) return <Auth />

  const modalTmdbId = selectedMovie ? (selectedMovie.movie_id ?? selectedMovie.id) : null

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.logo}>Movie Watchlist</h1>
        <div style={styles.headerRight}>
          <span style={styles.email}>{session.user.email}</span>
          <button onClick={handleSignOut} style={styles.signOutBtn}>Sign Out</button>
        </div>
      </header>

      <nav style={styles.nav}>
        <button
          style={{ ...styles.tab, ...(activeTab === 'search' ? styles.tabActive : {}) }}
          onClick={() => { setActiveTab('search'); localStorage.setItem('mw_active_tab', 'search') }}
        >
          Search
        </button>
        <button
          style={{ ...styles.tab, ...(activeTab === 'watchlist' ? styles.tabActive : {}) }}
          onClick={() => { setActiveTab('watchlist'); localStorage.setItem('mw_active_tab', 'watchlist') }}
        >
          My Watchlist
          {watchlist.length > 0 && (
            <span style={styles.badge}>{watchlist.length}</span>
          )}
        </button>
      </nav>

      <main style={styles.main}>
        {activeTab === 'search' ? (
          <MovieSearch
            query={query}
            setQuery={setQuery}
            results={results}
            loading={searchLoading}
            error={searchError}
            isInWatchlist={isInWatchlist}
            onSave={addToWatchlist}
            onRemove={removeFromWatchlist}
            onSelectMovie={handleSelectMovie}
          />
        ) : (
          <Watchlist
            watchlist={watchlist}
            loading={watchlistLoading}
            error={watchlistError}
            onRemove={removeFromWatchlist}
            onSelectMovie={handleSelectMovie}
          />
        )}
      </main>

      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          isSaved={isInWatchlist(modalTmdbId)}
          onSave={addToWatchlist}
          onRemove={removeFromWatchlist}
          onUpdateReview={updateReview}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}

const styles = {
  center: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#141414',
  },
  page: {
    minHeight: '100vh',
    background: '#141414',
    color: '#fff',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    borderBottom: '1px solid #222',
  },
  logo: {
    color: '#e50914',
    margin: 0,
    fontSize: '1.5rem',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  email: {
    color: '#888',
    fontSize: '0.85rem',
  },
  signOutBtn: {
    padding: '0.4rem 0.9rem',
    borderRadius: '6px',
    border: '1px solid #333',
    background: 'transparent',
    color: '#aaa',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  nav: {
    display: 'flex',
    padding: '0 2rem',
    borderBottom: '1px solid #222',
  },
  tab: {
    padding: '0.85rem 1.25rem',
    background: 'none',
    border: 'none',
    borderBottom: '2px solid transparent',
    color: '#888',
    cursor: 'pointer',
    fontSize: '0.95rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '-1px',
  },
  tabActive: {
    color: '#fff',
    borderBottomColor: '#e50914',
  },
  badge: {
    background: '#e50914',
    color: '#fff',
    borderRadius: '999px',
    fontSize: '0.7rem',
    padding: '0.1rem 0.45rem',
    fontWeight: 600,
  },
  main: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
}
