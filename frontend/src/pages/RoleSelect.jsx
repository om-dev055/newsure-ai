import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiEye, FiEdit3, FiArrowRight, FiShield } from 'react-icons/fi'

export default function RoleSelect() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()

  const chooseViewer = () => {
    updateUser({ role: 'viewer' })
    navigate('/')
  }

  const chooseReporter = () => {
    updateUser({ role: 'reporter' })
    navigate('/verify')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
         style={{
           background: 'radial-gradient(ellipse at 60% 30%, rgba(99,102,241,0.1) 0%, transparent 60%), #0a0a12'
         }}>

      {/* Orbs */}
      <div className="fixed top-10 right-20 w-64 h-64 rounded-full opacity-8 animate-float pointer-events-none"
           style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
      <div className="fixed bottom-10 left-20 w-48 h-48 rounded-full opacity-8 animate-float pointer-events-none"
           style={{ background: 'radial-gradient(circle, #ec4899, transparent)', animationDelay:'2s' }} />

      <div className="w-full max-w-2xl animate-slide-up">

        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full
                          bg-primary-500/10 border border-primary-500/20 mb-4">
            <FiShield className="text-primary-400 text-sm" />
            <span className="text-primary-300 text-sm font-medium">Choose Your Role</span>
          </div>
          <h1 className="font-display text-4xl font-bold text-white mb-2">
            Welcome, <span className="gradient-text">{user?.name}</span>!
          </h1>
          <p className="text-gray-400">How would you like to use NewsSure today?</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

          {/* Viewer Card */}
          <button onClick={chooseViewer}
                  id="role-viewer"
                  className="group glass-card p-8 text-left hover:border-primary-500/40
                             hover:-translate-y-2 transition-all duration-300 cursor-pointer">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600/30 to-primary-400/10
                            border border-primary-500/20 flex items-center justify-center mb-5
                            group-hover:scale-110 transition-transform duration-300">
              <FiEye className="text-primary-400 text-2xl" />
            </div>
            <h2 className="font-display text-2xl font-bold text-white mb-2">Viewer</h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              Browse and read verified news. Search by location or topic. Like stories that matter.
            </p>
            <ul className="space-y-1.5 mb-6">
              {['Browse all verified news','Search by location / keyword','Like & save articles','Read full stories'].map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 text-primary-400 text-sm font-semibold
                            group-hover:gap-3 transition-all duration-200">
              Continue as Viewer <FiArrowRight />
            </div>
          </button>

          {/* Reporter Card */}
          <button onClick={chooseReporter}
                  id="role-reporter"
                  className="group glass-card p-8 text-left hover:border-accent-500/40
                             hover:-translate-y-2 transition-all duration-300 cursor-pointer">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-600/30 to-accent-400/10
                            border border-accent-500/20 flex items-center justify-center mb-5
                            group-hover:scale-110 transition-transform duration-300">
              <FiEdit3 className="text-accent-400 text-2xl" />
            </div>
            <h2 className="font-display text-2xl font-bold text-white mb-2">Reporter</h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              Submit news stories for AI-powered verification. Requires identity verification.
            </p>
            <ul className="space-y-1.5 mb-6">
              {['Submit news with AI verification','Upload images & media','Publish anonymously','Reporter dashboard'].map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-500" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 text-accent-400 text-sm font-semibold
                            group-hover:gap-3 transition-all duration-200">
              Become a Reporter <FiArrowRight />
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
