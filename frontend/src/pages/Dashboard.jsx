import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../api'

export default function Dashboard() {
  const { t } = useTranslation()
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/questions').then(r => setQuestions(r.data)).finally(() => setLoading(false))
  }, [])

  return (
    <div className="container" style={{paddingTop: 24}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h1 className="page-title" style={{margin:0}}>{t('dashboard.title')}</h1>
        <Link to="/ask" className="btn btn-accent">{t('dashboard.askButton')}</Link>
      </div>
      <p style={{color:'#888', marginBottom:16, marginTop:4}}>
        {t('dashboard.questionCount', { count: questions.length })}
      </p>

      {loading && <p>{t('dashboard.loading')}</p>}
      {questions.map(q => (
        <div key={q.id} className="card">
          <Link to={`/question/${q.id}`} style={{fontSize:'1.1rem', fontWeight:700, color:'#1a1a2e'}}>
            {q.title}
          </Link>
          <div style={{marginTop:8}}>
            {q.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
          </div>
          <div className="meta" style={{marginTop:8}}>
            {t('dashboard.askedBy')}{' '}
            <Link to={`/profile/${q.author_username}`} style={{color:'#f5a623', fontWeight:600}}>
              {q.author_username}
            </Link>
            {' · '}{q.answer_count} answer{q.answer_count !== 1 ? 's' : ''}
            {' · '}{new Date(q.created_at).toLocaleDateString()}
          </div>
        </div>
      ))}
      {!loading && questions.length === 0 && (
        <div className="card" style={{textAlign:'center', padding:40, color:'#888'}}>
          {t('dashboard.noQuestions')}
        </div>
      )}
    </div>
  )
}
