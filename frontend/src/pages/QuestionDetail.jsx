import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../api'
import VoteButtons from '../components/VoteButtons'

export default function QuestionDetail() {
  const { id } = useParams()
  const { t } = useTranslation()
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
      setError(e.response?.data?.detail || t('questionDetail.error'))
    } finally {
      setLoading(false)
    }
  }

  async function deleteAnswer(answerId) {
    if (!window.confirm(t('questionDetail.deleteConfirm'))) return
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

  if (!question) return <div className="container" style={{paddingTop:24}}>{t('questionDetail.loading')}</div>

  return (
    <div className="container" style={{paddingTop:24}}>
      <div className="card">
        <h1 style={{fontSize:'1.4rem', fontWeight:700}}>{question.title}</h1>
        <p style={{marginTop:12, lineHeight:1.7, color:'#333'}}>{question.body}</p>
        <div style={{marginTop:10}}>
          {question.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
        </div>
        <div className="meta" style={{marginTop:10}}>
          {t('questionDetail.askedBy')}{' '}
          <Link to={`/profile/${question.author_username}`} style={{color:'#f5a623', fontWeight:600}}>
            {question.author_username}
          </Link>
          {' · '}{new Date(question.created_at).toLocaleDateString()}
        </div>
      </div>

      <h2 style={{fontSize:'1.1rem', fontWeight:700, margin:'20px 0 12px'}}>
        {t(answers.length === 1 ? 'questionDetail.answersCount_one' : 'questionDetail.answersCount_other', { count: answers.length })}
      </h2>

      {answers.map(a => (
        <div key={a.id} className="card">
          {a.bonus_awarded && (
            <div style={{color:'#f5a623', fontWeight:700, fontSize:'0.9rem', marginBottom:8}}>
              {t('questionDetail.topAnswer')}
            </div>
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
              <button className="btn btn-danger btn-sm" onClick={() => deleteAnswer(a.id)}>
                {t('questionDetail.deleteAnswer')}
              </button>
            )}
          </div>
        </div>
      ))}

      <div className="card" style={{marginTop:8}}>
        <div className="section-title">{t('questionDetail.yourAnswer')}</div>
        <div style={{marginBottom:8, fontSize:'0.85rem', color:'#27ae60', fontWeight:600}}>
          {t('questionDetail.pointsHint')}
        </div>
        <form onSubmit={postAnswer}>
          <div className="form-group">
            <textarea
              placeholder={t('questionDetail.answerPlaceholder')}
              value={body}
              onChange={e => setBody(e.target.value)}
              required
            />
          </div>
          {error && <p className="error-msg">{error}</p>}
          <button type="submit" className="btn btn-accent" disabled={loading}>
            {loading ? t('questionDetail.submittingAnswer') : t('questionDetail.submitAnswer')}
          </button>
        </form>
      </div>
    </div>
  )
}
