import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../api'
import LanguageSwitcher from './LanguageSwitcher'

export default function Navbar() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [user, setUser] = useState(null)
  const username = localStorage.getItem('username')

  useEffect(() => {
    api.get('/users/me').then(r => setUser(r.data)).catch(() => {})
  }, [])

  function logout() {
    localStorage.clear()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">{t('nav.brand')}</Link>
      <div className="nav-links">
        <Link to="/">{t('nav.questions')}</Link>
        <Link to="/ask">{t('nav.ask')}</Link>
        <Link to="/transfer">{t('nav.transfer')}</Link>
        {username && <Link to={`/profile/${username}`}>{t('nav.profile')}</Link>}
        {user && <span className="points-badge">⭐ {user.points} pts</span>}
        <LanguageSwitcher />
        <button onClick={logout} className="btn btn-sm" style={{background:'#e74c3c',color:'#fff'}}>
          {t('nav.logout')}
        </button>
      </div>
    </nav>
  )
}
