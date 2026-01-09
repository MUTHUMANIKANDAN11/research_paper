
import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import { useNavigate } from 'react-router-dom'

/*
  Upload form:
  - title, abstract, keywords, domain, PDF file
  - fetch users for collaborator selection: GET /admin/users
  - submit to POST /papers/upload as multipart/form-data
*/

export default function Upload() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [abstract, setAbstract] = useState('')
  const [keywords, setKeywords] = useState('')
  const [domain, setDomain] = useState('')
  const [file, setFile] = useState(null)
  const [users, setUsers] = useState([])
  const [selectedCollaborators, setSelectedCollaborators] = useState(new Set())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    async function fetchUsers() {
      try {
        const res = await api.get('/admin/users')
        if (!mounted) return
        // assume res.data is array of users
        setUsers(res.data || [])
      } catch (err) {
        console.error('Failed to fetch users', err)
      }
    }
    fetchUsers()
    return () => {
      mounted = false
    }
  }, [])

  function toggleCollaborator(id) {
    setSelectedCollaborators((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!title || !abstract || !file) {
      setError('Please provide title, abstract and a PDF file.')
      return
    }
    setLoading(true)
    try {
      const form = new FormData()
      form.append('title', title)
      form.append('abstract', abstract)
      form.append('keywords', keywords)
      form.append('domain', domain)
      form.append('file', file)
      // append collaborators as collaborators[]
      for (const id of selectedCollaborators) {
        form.append('collaborators[]', id)
      }

      const res = await api.post('/papers/upload', form)
      const paperId = res?.data?.id || res?.data?.paperId || res?.data
      if (paperId) {
        navigate(`/paper/${paperId}`)
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2>Upload Paper</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>

        <div>
          <label>Abstract</label>
          <textarea value={abstract} onChange={(e) => setAbstract(e.target.value)} required />
        </div>

        <div>
          <label>Keywords (comma separated)</label>
          <input value={keywords} onChange={(e) => setKeywords(e.target.value)} />
        </div>

        <div>
          <label>Domain</label>
          <input value={domain} onChange={(e) => setDomain(e.target.value)} />
        </div>

        <div>
          <label>PDF File</label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
        </div>

        <div>
          <label>Collaborators</label>
          <div>
            {users.length === 0 && <small>No users found or loading...</small>}
            {users.map((u) => (
              <div key={u.id || u._id}>
                <label>
                  <input
                    type="checkbox"
                    checked={selectedCollaborators.has(u.id || u._id)}
                    onChange={() => toggleCollaborator(u.id || u._id)}
                  />
                  {u.name || u.email}
                </label>
              </div>
            ))}
          </div>
        </div>

        {error && <div style={{ color: 'red' }}>{error}</div>}

        <button type="submit" disabled={loading}>
          {loading ? 'Uploading…' : 'Upload'}
        </button>
      </form>
    </div>
  )
}

export default function Upload() {
  return (
    <div>
      <h2>Upload</h2>
      <p>Protected upload view.</p>
    </div>
  )
}
