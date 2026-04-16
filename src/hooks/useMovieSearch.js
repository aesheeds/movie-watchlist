import { useState, useEffect, useRef } from 'react'

const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY
const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const CACHE_TTL = 10 * 60 * 1000 // 10 minutes

function getCached(query) {
  try {
    const raw = localStorage.getItem(`tmdb_cache_${query.toLowerCase()}`)
    if (!raw) return null
    const { results, timestamp } = JSON.parse(raw)
    if (Date.now() - timestamp > CACHE_TTL) {
      localStorage.removeItem(`tmdb_cache_${query.toLowerCase()}`)
      return null
    }
    return results
  } catch {
    return null
  }
}

function setCache(query, results) {
  try {
    localStorage.setItem(
      `tmdb_cache_${query.toLowerCase()}`,
      JSON.stringify({ results, timestamp: Date.now() })
    )
  } catch {
    // localStorage full or unavailable — fail silently
  }
}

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
    const cached = getCached(searchQuery)
    if (cached) {
      setResults(cached)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(searchQuery)}&language=en-US&page=1`
      )
      if (!res.ok) throw new Error('Failed to fetch movies')
      const data = await res.json()
      const movies = data.results || []
      setCache(searchQuery, movies)
      setResults(movies)
    } catch {
      setError('Could not load results. Check your TMDB API key.')
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  return { query, setQuery, results, loading, error }
}
