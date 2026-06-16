import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../api'

export default function AskQuestion() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [form, setForm] = useState({ title: '', body: '', tags: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = {
        title: form.title,
        body: form.body,
        tags: form.tags.split(',').map(tag => tag.trim()).filter(Boolean)
      }
      const res = await api.post('/questions', payload)
      navigate(`/question/${res.data.id}`)
    } catch (e) {
      setError(e.response?.data?.detail || t('askQuestion.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{paddingTop:24, maxWidth:700}}>
      <h1 className="page-title">{t('askQuestion.title')}</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('askQuestion.titleLabel')}</label>
            <input
              placeholder={t('askQuestion.titlePlaceholder')}
              value={form.title}
              onChange={e => setForm({...form, title: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>{t('askQuestion.bodyLabel')}</label>
            <textarea
              placeholder={t('askQuestion.bodyPlaceholder')}
              value={form.body}
              onChange={e => setForm({...form, body: e.target.value})}
              style={{minHeight:160}}
              required
            />
          </div>
          <div className="form-group">
            <label>{t('askQuestion.tagsLabel')}</label>
            <input
              placeholder={t('askQuestion.tagsPlaceholder')}
              value={form.tags}
              onChange={e => setForm({...form, tags: e.target.value})}
            />
          </div>
          {error && <p className="error-msg">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? t('askQuestion.submitting') : t('askQuestion.submit')}
          </button>
        </form>
      </div>
    </div>
  )
}
