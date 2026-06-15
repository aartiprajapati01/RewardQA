import api from '../api'
import { useState } from 'react'

export default function VoteButtons({ answer, onUpdate, myUserId }) {
  const [loading, setLoading] = useState(false)

  const hasUpvoted = myUserId && answer.voters_up?.includes(myUserId)
  const hasDownvoted = myUserId && answer.voters_down?.includes(myUserId)

  async function vote(type) {
    setLoading(true)
    try {
      const res = await api.post(`/answers/${answer.id}/vote?vote_type=${type}`)
      onUpdate(res.data)
    } catch (e) {
      alert(e.response?.data?.detail || 'Vote failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="vote-group">
      <button
        className="vote-btn"
        onClick={() => vote('up')}
        disabled={loading}
        title="Upvote"
        style={hasUpvoted ? {color:'#27ae60', fontWeight:700} : {}}
      >▲</button>
      <span className="vote-count" style={{color:'#27ae60'}}>{answer.upvotes}</span>
      <button
        className="vote-btn"
        onClick={() => vote('down')}
        disabled={loading}
        title="Downvote"
        style={hasDownvoted ? {color:'#e74c3c', fontWeight:700} : {}}
      >▼</button>
      <span className="vote-count" style={{color:'#e74c3c'}}>{answer.downvotes}</span>
    </div>
  )
}
