import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../api/axios'

export default function Review() {
  const navigate = useNavigate()
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const initialPaperId = params.get('paperId') || ''

  const [paperId, setPaperId] = useState(initialPaperId)
  const [rating, setRating] = useState(5)
  const [comments, setComments] = useState('')
  const [suggestions, setSuggestions] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!paperId) {
      setError('Paper ID is required')
      return
    }
    setLoading(true)
    try {
      const payload = { paperId, rating, comments, suggestions }
      const res = await api.post('/reviews', payload)
      const created = res?.data
      // redirect to paper page if possible
      navigate(`/paper/${paperId}`)
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to submit review')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2>Submit Review</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Paper ID</label>
          <input value={paperId} onChange={(e) => setPaperId(e.target.value)} required />
        </div>

        <div>
          <label>Rating</label>
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
            <option value={4}>4</option>
            <option value={5}>5</option>
          </select>
        </div>

        <div>
          <label>Comments</label>
          <textarea value={comments} onChange={(e) => setComments(e.target.value)} />
        </div>

        <div>
          <label>Suggestions</label>
          <textarea value={suggestions} onChange={(e) => setSuggestions(e.target.value)} />
        </div>

        {error && <div style={{ color: 'red' }}>{error}</div>}

        <button type="submit" disabled={loading}>{loading ? 'Submitting…' : 'Submit Review'}</button>
      </form>
    </div>
  )
}
