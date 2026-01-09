import React from 'react'
import { useParams } from 'react-router-dom'

export default function Paper() {
  const { id } = useParams()
  return (
    <div>
      <h2>Paper {id}</h2>
      <p>Protected paper detail view.</p>
    </div>
  )
}
