import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiShield, FiLogOut, FiPlusCircle, FiHome, FiUser } from 'react-icons/fi'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 backdrop-blur-xl"
         style={{ background: 'rgba(10,10,18,0.85)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500
                          flex items-center justify-center shadow-lg
                          group-hover:scale-110 transition-transform duration-200">
            <FiShield className="text-white text-sm" />
          </div>
          <span className="font-display text-xl font-bold gradient-text">NewsSure</span>
        </Link>

        {/* Nav links */}
        <div className="hidden sm:flex items-center gap-1">
          <Link to="/"
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm text-gray-400
                           hover:text-white hover:bg-white/5 transition-all duration-200">
            <FiHome className="text-base" /> Home
          </Link>
          {user?.role === 'reporter' && user?.verified && (
            <Link to="/submit"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm text-gray-400
                             hover:text-white hover:bg-white/5 transition-all duration-200">
              <FiPlusCircle className="text-base" /> Submit News
            </Link>
          )}
        </div>

        {/* User area */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-accent-500
                            flex items-center justify-center text-xs font-bold text-white">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-white leading-none">{user?.name}</p>
              <p className="text-[10px] text-gray-400 capitalize leading-none mt-0.5">
                {user?.role}
                {user?.verified && user?.role === 'reporter' && (
                  <span className="ml-1 text-emerald-400">✓</span>
                )}
              </p>
            </div>
          </div>

          <button onClick={handleLogout}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-400
                             hover:bg-red-500/10 transition-all duration-200">
            <FiLogOut />
          </button>
        </div>
      </div>
    </nav>
  )
}
