import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../api'

export default function TransferPoints() {
  const { t } = useTranslation()
  const [myPoints, setMyPoints] = useState(0)
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [selected, setSelected] = useState(null)
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/users/me').then(r => setMyPoints(r.data.points)).catch(() => {})
  }, [])

  async function searchUsers(e) {
    e.preventDefault()
    if (!search.trim()) return
    try {
      const res = await api.get(`/users/search?q=${encodeURIComponent(search)}`)
      setResults(res.data)
      setSelected(null)
      setMessage('')
      setError('')
    } catch {
      setError(t('transfer.searchFailed'))
    }
  }

  async function doTransfer(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    if (!selected) return setError(t('transfer.noRecipient'))
    if (myPoints <= 10) return setError(t('transfer.needMorePoints'))
    const amt = parseInt(amount)
    if (!amt || amt <= 0) return setError('Enter a valid amount')

    setLoading(true)
    try {
      await api.post('/users/transfer', { to_username: selected.username, amount: amt })
      setMyPoints(prev => prev - amt)
      setMessage(t('transfer.success', { amount: amt, username: selected.username }))
      setAmount('')
      setSelected(null)
      setResults([])
      setSearch('')
    } catch (e) {
      setError(e.response?.data?.detail || t('transfer.failed'))
    } finally {
      setLoading(false)
    }
  }

  const canTransfer = myPoints > 10

  return (
    <div className="container" style={{paddingTop:24, maxWidth:600}}>
      <h1 className="page-title">{t('transfer.title')}</h1>

      <div className="card" style={{textAlign:'center', marginBottom:20}}>
        <div style={{color:'#888', fontSize:'0.85rem'}}>{t('transfer.balanceLabel')}</div>
        <div className="points-big">{myPoints}</div>
        <div style={{color:'#888', fontSize:'0.8rem', marginTop:4}}>{t('transfer.pointsLabel')}</div>
        {!canTransfer && (
          <p style={{color:'#e67e22', marginTop:12, fontSize:'0.9rem'}}>
            {t('transfer.notEnough')}
          </p>
        )}
      </div>

      {canTransfer ? (
        <>
          <div className="card">
            <div className="section-title">{t('transfer.searchTitle')}</div>
            <form onSubmit={searchUsers} style={{display:'flex', gap:8}}>
              <input
                className="form-group"
                style={{flex:1, padding:'10px 14px', border:'1.5px solid #ddd', borderRadius:8, fontSize:'0.95rem'}}
                placeholder={t('transfer.searchPlaceholder')}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">{t('transfer.searchButton')}</button>
            </form>

            {results.length > 0 && (
              <div style={{marginTop:12}}>
                {results.map(u => (
                  <div
                    key={u.id}
                    onClick={() => { setSelected(u); setMessage(''); setError('') }}
                    style={{
                      padding:'10px 14px', borderRadius:8, cursor:'pointer', marginBottom:6,
                      background: selected?.id === u.id ? '#fff8e8' : '#f8f8f8',
                      border: selected?.id === u.id ? '2px solid #f5a623' : '2px solid transparent',
                      display:'flex', justifyContent:'space-between'
                    }}
                  >
                    <span style={{fontWeight:600}}>{u.username}</span>
                    <span style={{color:'#f5a623'}}>⭐ {u.points} pts</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selected && (
            <div className="card">
              <div className="section-title">
                {t('transfer.transferTo')} <span style={{color:'#f5a623'}}>{selected.username}</span>
              </div>
              <form onSubmit={doTransfer}>
                <div className="form-group">
                  <label>{t('transfer.amountLabel', { count: myPoints })}</label>
                  <input
                    type="number"
                    min={1}
                    max={myPoints - 10}
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder={t('transfer.amountPlaceholder', { max: myPoints - 10 })}
                    required
                  />
                  <small style={{color:'#888', fontSize:'0.8rem', marginTop:4, display:'block'}}>
                    {t('transfer.keepNote')}
                  </small>
                </div>
                {error && <p className="error-msg">{error}</p>}
                {message && <p className="success-msg">{message}</p>}
                <button type="submit" className="btn btn-accent" disabled={loading}>
                  {loading ? t('transfer.submitting') : t('transfer.submitTransfer', { count: amount || '?' })}
                </button>
              </form>
            </div>
          )}
        </>
      ) : (
        <div className="card" style={{textAlign:'center', padding:40, color:'#888'}}>
          <div style={{fontSize:'3rem', marginBottom:12}}>🔒</div>
          <p>{t('transfer.lockedTitle')}</p>
          <p style={{marginTop:8}}>{t('transfer.earnMore')}</p>
        </div>
      )}

      {error && !selected && <p className="error-msg">{error}</p>}
      {message && <p className="success-msg" style={{marginTop:12}}>{message}</p>}
    </div>
  )
}
