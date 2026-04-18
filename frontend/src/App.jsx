import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import RoleSelect from './pages/RoleSelect'
import ReporterVerify from './pages/ReporterVerify'
import HomePage from './pages/HomePage'
import SubmitNews from './pages/SubmitNews'
import NewsDetail from './pages/NewsDetail'
import Navbar from './components/Navbar'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function ReporterRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'reporter' || !user.verified) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/role"     element={<PrivateRoute><RoleSelect /></PrivateRoute>} />
          <Route path="/verify"   element={<PrivateRoute><ReporterVerify /></PrivateRoute>} />
          <Route path="/"         element={<PrivateRoute><><Navbar /><HomePage /></></PrivateRoute>} />
          <Route path="/submit"   element={<ReporterRoute><Navbar /><SubmitNews /></ReporterRoute>} />
          <Route path="/news/:id" element={<PrivateRoute><><Navbar /><NewsDetail /></></PrivateRoute>} />
          <Route path="*"         element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
