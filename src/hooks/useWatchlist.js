import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../supabaseClient'

export function useWatchlist(userId) {
  const [watchlist, setWatchlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(null)

  useEffect(() => {
    if (!userId) return
    fetchWatchlist()
  }, [userId])

  async function fetchWatchlist() {
    setLoading(true)
    setFetchError(null)
    const { data, error } = await supabase
      .from('watchlist')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) setFetchError('Could not load your watchlist. Please refresh.')
    else setWatchlist(data)
    setLoading(false)
  }

  const addToWatchlist = useCallback(async (movie) => {
    const entry = {
      user_id: userId,
      // movie.movie_id exists when re-adding a previously removed watchlist entry
      // movie.id is used for fresh TMDB search results
      movie_id: movie.movie_id ?? movie.id,
      title: movie.title,
      poster_path: movie.poster_path ?? null,
      overview: movie.overview ?? null,
      release_date: movie.release_date ?? null,
    }

    const { data, error } = await supabase
      .from('watchlist')
      .insert(entry)
      .select()
      .single()

    if (!error) setWatchlist(prev => [data, ...prev])
    return { error }
  }, [userId])

  const removeFromWatchlist = useCallback(async (movieId) => {
    const { error } = await supabase
      .from('watchlist')
      .delete()
      .eq('user_id', userId)
      .eq('movie_id', movieId)

    if (!error) setWatchlist(prev => prev.filter(m => m.movie_id !== movieId))
    return { error }
  }, [userId])

  const isInWatchlist = useCallback((movieId) => {
    return watchlist.some(m => m.movie_id === movieId)
  }, [watchlist])

  const updateReview = useCallback(async (movieId, review) => {
    const { error } = await supabase
      .from('watchlist')
      .update({ review })
      .eq('user_id', userId)
      .eq('movie_id', movieId)

    if (!error) {
      setWatchlist(prev =>
        prev.map(m => m.movie_id === movieId ? { ...m, review } : m)
      )
    }
    return { error }
  }, [userId])

  const getWatchlistEntry = useCallback((movieId) => {
    return watchlist.find(m => m.movie_id === movieId) ?? null
  }, [watchlist])

  return { watchlist, loading, fetchError, addToWatchlist, removeFromWatchlist, isInWatchlist, updateReview, getWatchlistEntry }
}
