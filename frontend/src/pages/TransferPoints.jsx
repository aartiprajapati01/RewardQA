import { useState, useEffect } from 'react'
import api from '../api'

export default function TransferPoints() {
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
      setError('Search failed')
    }
  }

  async function doTransfer(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    if (!selected) return setError('Select a recipient first')
    if (myPoints <= 10) return setError('You need more than 10 points to transfer')
    const amt = parseInt(amount)
    if (!amt || amt <= 0) return setError('Enter a valid amount')

    setLoading(true)
    try {
      const res = await api.post('/users/transfer', { to_username: selected.username, amount: amt })
      setMyPoints(prev => prev - amt)
      setMessage(`Successfully transferred ${amt} points to ${selected.username}!`)
      setAmount('')
      setSelected(null)
      setResults([])
      setSearch('')
    } catch (e) {
      setError(e.response?.data?.detail || 'Transfer failed')
    } finally {
      setLoading(false)
    }
  }

  const canTransfer = myPoints > 10

  return (
    <div className="container" style={{paddingTop:24, maxWidth:600}}>
      <h1 className="page-title">Transfer Points</h1>

      {/* My balance */}
      <div className="card" style={{textAlign:'center', marginBottom:20}}>
        <div style={{color:'#888', fontSize:'0.85rem'}}>Your Balance</div>
        <div className="points-big">{myPoints}</div>
        <div style={{color:'#888', fontSize:'0.8rem', marginTop:4}}>⭐ Points</div>
        {!canTransfer && (
          <p style={{color:'#e67e22', marginTop:12, fontSize:'0.9rem'}}>
            You need more than 10 points to transfer. Earn more by answering questions!
          </p>
        )}
      </div>

      {canTransfer ? (
        <>
          {/* Search */}
          <div className="card">
            <div className="section-title">Search Recipient</div>
            <form onSubmit={searchUsers} style={{display:'flex', gap:8}}>
              <input
                className="form-group"
                style={{flex:1, padding:'10px 14px', border:'1.5px solid #ddd', borderRadius:8, fontSize:'0.95rem'}}
                placeholder="Search by username..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Search</button>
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

          {/* Transfer form */}
          {selected && (
            <div className="card">
              <div className="section-title">
                Transfer to <span style={{color:'#f5a623'}}>{selected.username}</span>
              </div>
              <form onSubmit={doTransfer}>
                <div className="form-group">
                  <label>Amount (you have {myPoints} pts)</label>
                  <input
                    type="number"
                    min={1}
                    max={myPoints - 10}
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder={`Max ${myPoints - 10} points`}
                    required
                  />
                  <small style={{color:'#888', fontSize:'0.8rem', marginTop:4, display:'block'}}>
                    You must keep at least 10 points after transfer.
                  </small>
                </div>
                {error && <p className="error-msg">{error}</p>}
                {message && <p className="success-msg">{message}</p>}
                <button type="submit" className="btn btn-accent" disabled={loading}>
                  {loading ? 'Transferring...' : `Transfer ${amount || '?'} points`}
                </button>
              </form>
            </div>
          )}
        </>
      ) : (
        <div className="card" style={{textAlign:'center', padding:40, color:'#888'}}>
          <div style={{fontSize:'3rem', marginBottom:12}}>🔒</div>
          <p>Transfer feature unlocked when you have more than 10 points.</p>
          <p style={{marginTop:8}}>Answer questions to earn points!</p>
        </div>
      )}

      {error && !selected && <p className="error-msg">{error}</p>}
      {message && <p className="success-msg" style={{marginTop:12}}>{message}</p>}
    </div>
  )
}
