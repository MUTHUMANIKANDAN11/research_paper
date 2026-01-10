import React from 'react'
import { Link } from 'react-router-dom'

export default function PaperSummary({ paper, actions }) {
  if (!paper) return null

  const owner = paper.ownerId?.name || paper.ownerId?.email || '—'
  const status = paper.status || 'n/a'
  const created = paper.createdAt ? new Date(paper.createdAt).toLocaleString() : '—'

  return (
    <div style={{ border: '1px solid #e6e6e6', padding: 12, borderRadius: 6, marginBottom: 8, display: 'flex', gap: 12, alignItems: 'center' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600 }}>{paper.title}</div>
        <div style={{ color: '#666', fontSize: 13 }}>{owner} • <span style={{ textTransform: 'capitalize' }}>{status}</span></div>
        <div style={{ color: '#999', fontSize: 12 }}>{created}</div>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {actions?.map((a, idx) => (
          a.href ? (
            <Link key={idx} to={a.href}>{a.label}</Link>
          ) : (
            <button key={idx} onClick={() => a.onClick && a.onClick(paper)}>{a.label}</button>
          )
        ))}
      </div>
    </div>
  )
}
