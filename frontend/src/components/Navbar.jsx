import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../api'

export default function Navbar() {
  const navigate = useNavigate()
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
      <Link to="/" className="brand">RewardQA</Link>
      <div className="nav-links">
        <Link to="/">Questions</Link>
        <Link to="/ask">Ask</Link>
        <Link to="/transfer">Transfer</Link>
        {username && <Link to={`/profile/${username}`}>Profile</Link>}
        {user && <span className="points-badge">⭐ {user.points} pts</span>}
        <button onClick={logout} className="btn btn-sm" style={{background:'#e74c3c',color:'#fff'}}>Logout</button>
      </div>
    </nav>
  )
}
