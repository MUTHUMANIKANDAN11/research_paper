import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import PaperSummary from '../components/PaperSummary'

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
          <div>
            {assigned.map((p) => (
              <PaperSummary
                key={p._id}
                paper={p}
                actions={[
                  { label: 'View', href: `/paper/${p._id}` },
                  { label: 'Submit Review', href: `/review?paperId=${p._id}` },
                ]}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
