import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Paper() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [paper, setPaper] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    async function fetchPaper() {
      setLoading(true)
      try {
        const res = await api.get(`/papers/${id}`)
        if (!mounted) return
        setPaper(res.data)
      } catch (err) {
        setError(err?.response?.data?.message || err.message || 'Failed to load paper')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    fetchPaper()
    return () => {
      mounted = false
    }
  }, [id])

  function currentUserId() {
    if (!user) return null
    return user.id || user._id || user.sub || user.userId || null
  }

  function ownerId() {
    if (!paper) return null
    // owner may be an object or an id string
    if (paper.owner) {
      return typeof paper.owner === 'string' ? paper.owner : (paper.owner.id || paper.owner._id || paper.owner.userId || null)
    }
    if (paper.userId) return paper.userId
    if (paper.ownerId) return paper.ownerId
    return null
  }

  const isOwner = !!currentUserId() && !!ownerId() && currentUserId() === ownerId()

  async function handleDelete() {
    if (!confirm('Delete this paper? This action cannot be undone.')) return
    try {
      await api.delete(`/papers/${id}`)
      navigate('/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to delete')
    }
  }

  if (loading) return <div>Loading paper…</div>
  if (error) return <div style={{ color: 'red' }}>{error}</div>
  if (!paper) return <div>No paper found.</div>

  return (
    <div>
      <h2>{paper.title || `Paper ${id}`}</h2>

      <div>
        <strong>Owner:</strong>{' '}
        {paper.owner && typeof paper.owner === 'object'
          ? paper.owner.name || paper.owner.email || paper.owner._id
          : paper.owner || paper.ownerId || paper.userId}
      </div>

      <div>
        <strong>Collaborators:</strong>
        <ul>
          {(paper.collaborators || []).length === 0 && <li>None</li>}
          {(paper.collaborators || []).map((c) => (
            <li key={c.id || c._id || c}>{c.name || c.email || c}</li>
          ))}
        </ul>
      </div>

      <div>
        <strong>Abstract:</strong>
        <p>{paper.abstract}</p>
      </div>

      <div>
        <strong>Keywords:</strong> {paper.keywords || ''}
      </div>

      <div>
        <strong>Domain:</strong> {paper.domain || ''}
      </div>

      <div>
        <strong>Reviews:</strong>
        <ul>
          {(paper.reviews || []).length === 0 && <li>No reviews yet</li>}
          {(paper.reviews || []).map((r) => (
            <li key={r.id || r._id}>
              <div><strong>By:</strong> {r.reviewerName || (r.reviewer && (r.reviewer.name || r.reviewer.email)) || r.reviewer}</div>
              <div><strong>Rating:</strong> {r.rating ?? '—'}</div>
              <div>{r.comment}</div>
            </li>
          ))}
        </ul>
      </div>

      {isOwner && (
        <div style={{ marginTop: 12 }}>
          <button onClick={() => navigate(`/upload?edit=${id}`)}>Edit</button>
          <button onClick={handleDelete} style={{ marginLeft: 8 }}>Delete</button>
        </div>
      )}
    </div>
  )
}
