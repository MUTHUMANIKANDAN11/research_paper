import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

export default function Dashboard() {
  const [assigned, setAssigned] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    async function fetchAssigned() {
      setLoading(true)
      setError(null)
      try {
        const res = await api.get('/papers/assigned')
        if (mounted) setAssigned(res.data || [])
      } catch (err) {
        if (mounted) setError(err?.response?.data?.msg || err.message || 'Failed to load assigned papers')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    fetchAssigned()
    return () => { mounted = false }
  }, [])

  return (
    <div>
      <h2>Dashboard</h2>

      <section>
        <h3>Assigned Papers</h3>
        {loading && <p>Loading assigned papers…</p>}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {!loading && assigned.length === 0 && <p>No papers assigned to you.</p>}

        {assigned.length > 0 && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>Title</th>
                <th style={{ textAlign: 'left' }}>Owner</th>
                <th>Status</th>
                <th>Assigned</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assigned.map((p) => (
                <tr key={p._id} style={{ borderTop: '1px solid #ddd' }}>
                  <td>{p.title}</td>
                  <td>{p.ownerId?.name || p.ownerId?.email || '—'}</td>
                  <td style={{ textTransform: 'capitalize' }}>{p.status || 'n/a'}</td>
                  <td>{new Date(p.createdAt).toLocaleString()}</td>
                  <td>
                    <Link to={`/paper/${p._id}`}>View</Link>
                    {' | '}
                    <Link to={`/review?paperId=${p._id}`}>Submit Review</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
