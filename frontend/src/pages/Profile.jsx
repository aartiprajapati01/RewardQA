import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../api'

export default function Profile() {
  const { username } = useParams()
  const { t } = useTranslation()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const myUsername = localStorage.getItem('username')

  useEffect(() => {
    setLoading(true)
    api.get(`/users/${username}`).then(r => setUser(r.data)).finally(() => setLoading(false))
  }, [username])

  if (loading) return <div className="container" style={{paddingTop:24}}>{t('profile.loading')}</div>
  if (!user) return <div className="container" style={{paddingTop:24}}>{t('profile.notFound')}</div>

  const isMe = myUsername === username

  return (
    <div className="container" style={{paddingTop:24, maxWidth:600}}>
      <div className="card" style={{textAlign:'center', padding:'40px 24px'}}>
        <div style={{
          width:80, height:80, borderRadius:'50%',
          background:'#1a1a2e', color:'#f5a623',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:'2rem', fontWeight:700, margin:'0 auto 16px'
        }}>
          {user.username[0].toUpperCase()}
        </div>
        <h2 style={{fontSize:'1.5rem', fontWeight:700}}>{user.username}</h2>
        <p style={{color:'#888', marginBottom:20}}>{user.email}</p>

        <div style={{
          background:'#fff8e8', borderRadius:12, padding:'20px 32px',
          display:'inline-block', border:'2px solid #f5a623'
        }}>
          <div style={{color:'#888', fontSize:'0.85rem', marginBottom:4}}>{t('profile.totalPoints')}</div>
          <div className="points-big">{user.points}</div>
          <div style={{color:'#888', fontSize:'0.8rem', marginTop:4}}>{t('profile.rewardPoints')}</div>
        </div>

        <div style={{marginTop:20, fontSize:'0.85rem', color:'#666'}}>
          <p>{t('profile.pointsRule1')}</p>
          <p>{t('profile.pointsRule2')}</p>
        </div>

        {isMe && user.points > 10 && (
          <div style={{marginTop:20}}>
            <Link to="/transfer" className="btn btn-accent">{t('profile.transferButton')}</Link>
          </div>
        )}
        {isMe && user.points <= 10 && (
          <div style={{marginTop:20, padding:'12px 20px', background:'#fff8e8', border:'1px solid #f5a623', borderRadius:8}}>
            <p style={{color:'#e67e22', fontSize:'0.9rem', margin:0}}>
              {t('profile.transferLocked')}
            </p>
          </div>
        )}
        {!isMe && user.points > 10 && (
          <div style={{marginTop:20, color:'#888', fontSize:'0.85rem'}}>
            {t('profile.canTransfer')}
          </div>
        )}
      </div>
    </div>
  )
}
