import { useState, useEffect, useRef } from 'react'

const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY
const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

export function useMovieSearch() {
  const [query, setQuery] = useState(() => localStorage.getItem('mw_search_query') ?? '')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const debounceTimer = useRef(null)

  useEffect(() => {
    localStorage.setItem('mw_search_query', query)

    if (!query.trim()) {
      setResults([])
      return
    }

    clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => {
      searchMovies(query.trim())
    }, 500)

    return () => clearTimeout(debounceTimer.current)
  }, [query])

  async function searchMovies(searchQuery) {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(searchQuery)}&language=en-US&page=1`
      )
      if (!res.ok) throw new Error('Failed to fetch movies')
      const data = await res.json()
      setResults(data.results || [])
    } catch {
      setError('Could not load results. Check your TMDB API key.')
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  return { query, setQuery, results, loading, error }
}
