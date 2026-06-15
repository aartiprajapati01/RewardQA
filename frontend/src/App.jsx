import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import QuestionDetail from './pages/QuestionDetail'
import Profile from './pages/Profile'
import TransferPoints from './pages/TransferPoints'
import AskQuestion from './pages/AskQuestion'

function PrivateRoute({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<PrivateRoute><><Navbar /><Dashboard /></></PrivateRoute>} />
        <Route path="/question/:id" element={<PrivateRoute><><Navbar /><QuestionDetail /></></PrivateRoute>} />
        <Route path="/profile/:username" element={<PrivateRoute><><Navbar /><Profile /></></PrivateRoute>} />
        <Route path="/transfer" element={<PrivateRoute><><Navbar /><TransferPoints /></></PrivateRoute>} />
        <Route path="/ask" element={<PrivateRoute><><Navbar /><AskQuestion /></></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
