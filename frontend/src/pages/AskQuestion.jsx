import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function AskQuestion() {
  const navigate = useNavigate()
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
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean)
      }
      const res = await api.post('/questions', payload)
      navigate(`/question/${res.data.id}`)
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to post question')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{paddingTop:24, maxWidth:700}}>
      <h1 className="page-title">Ask a Question</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              placeholder="What's your question?"
              value={form.title}
              onChange={e => setForm({...form, title: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>Body</label>
            <textarea
              placeholder="Describe your question in detail..."
              value={form.body}
              onChange={e => setForm({...form, body: e.target.value})}
              style={{minHeight:160}}
              required
            />
          </div>
          <div className="form-group">
            <label>Tags (comma separated)</label>
            <input
              placeholder="e.g. javascript, react, python"
              value={form.tags}
              onChange={e => setForm({...form, tags: e.target.value})}
            />
          </div>
          {error && <p className="error-msg">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Posting...' : 'Post Question'}
          </button>
        </form>
      </div>
    </div>
  )
}
