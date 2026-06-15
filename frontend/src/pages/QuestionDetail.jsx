import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api'
import VoteButtons from '../components/VoteButtons'

export default function QuestionDetail() {
  const { id } = useParams()
  const [question, setQuestion] = useState(null)
  const [answers, setAnswers] = useState([])
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [myUserId, setMyUserId] = useState(null)
  const myUsername = localStorage.getItem('username')

  useEffect(() => {
    api.get(`/questions/${id}`).then(r => setQuestion(r.data))
    api.get(`/answers/${id}`).then(r => setAnswers(r.data))
    if (localStorage.getItem('token')) {
      api.get('/users/me').then(r => setMyUserId(r.data.id)).catch(() => {})
    }
  }, [id])

  async function postAnswer(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post(`/answers/${id}`, { body })
      setAnswers(prev => [...prev, res.data])
      setBody('')
      if (question) setQuestion(prev => ({...prev, answer_count: prev.answer_count + 1}))
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to post answer')
    } finally {
      setLoading(false)
    }
  }

  async function deleteAnswer(answerId) {
    if (!window.confirm('Delete this answer? Points will be deducted.')) return
    try {
      await api.delete(`/answers/${answerId}`)
      setAnswers(prev => prev.filter(a => a.id !== answerId))
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to delete')
    }
  }

  function updateAnswer(updated) {
    setAnswers(prev => prev.map(a => a.id === updated.id ? updated : a))
  }

  if (!question) return <div className="container" style={{paddingTop:24}}>Loading...</div>

  return (
    <div className="container" style={{paddingTop:24}}>
      {/* Question */}
      <div className="card">
        <h1 style={{fontSize:'1.4rem', fontWeight:700}}>{question.title}</h1>
        <p style={{marginTop:12, lineHeight:1.7, color:'#333'}}>{question.body}</p>
        <div style={{marginTop:10}}>
          {question.tags.map(t => <span key={t} className="tag">{t}</span>)}
        </div>
        <div className="meta" style={{marginTop:10}}>
          Asked by{' '}
          <Link to={`/profile/${question.author_username}`} style={{color:'#f5a623', fontWeight:600}}>
            {question.author_username}
          </Link>
          {' · '}{new Date(question.created_at).toLocaleDateString()}
        </div>
      </div>

      {/* Answers */}
      <h2 style={{fontSize:'1.1rem', fontWeight:700, margin:'20px 0 12px'}}>
        {answers.length} Answer{answers.length !== 1 ? 's' : ''}
      </h2>

      {answers.map(a => (
        <div key={a.id} className="card">
          {a.bonus_awarded && (
            <div style={{color:'#f5a623', fontWeight:700, fontSize:'0.9rem', marginBottom:8}}>⭐ Top Answer</div>
          )}
          <p style={{lineHeight:1.7, marginBottom:12}}>{a.body}</p>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8}}>
            <VoteButtons answer={a} onUpdate={updateAnswer} myUserId={myUserId} />
            <div className="meta">
              <Link to={`/profile/${a.author_username}`} style={{color:'#f5a623', fontWeight:600}}>
                {a.author_username}
              </Link>
              {' · '}{new Date(a.created_at).toLocaleDateString()}
            </div>
            {a.author_username === myUsername && (
              <button className="btn btn-danger btn-sm" onClick={() => deleteAnswer(a.id)}>Delete</button>
            )}
          </div>
        </div>
      ))}

      {/* Post answer */}
      <div className="card" style={{marginTop:8}}>
        <div className="section-title">Your Answer</div>
        <div style={{marginBottom:8, fontSize:'0.85rem', color:'#27ae60', fontWeight:600}}>
          +5 points for answering · +5 bonus for 5 upvotes
        </div>
        <form onSubmit={postAnswer}>
          <div className="form-group">
            <textarea
              placeholder="Write your answer here..."
              value={body}
              onChange={e => setBody(e.target.value)}
              required
            />
          </div>
          {error && <p className="error-msg">{error}</p>}
          <button type="submit" className="btn btn-accent" disabled={loading}>
            {loading ? 'Posting...' : 'Post Answer (+5 pts)'}
          </button>
        </form>
      </div>
    </div>
  )
}
