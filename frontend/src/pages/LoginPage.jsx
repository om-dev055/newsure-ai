import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { FiShield, FiPhone, FiMail, FiUser, FiKey, FiArrowRight } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'

const TAB_SIGNUP = 'signup'
const TAB_LOGIN  = 'login'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate   = useNavigate()

  const [tab, setTab]         = useState(TAB_SIGNUP)
  const [step, setStep]       = useState(1) // 1=form, 2=otp
  const [loading, setLoading] = useState(false)

  // Form state
  const [name, setName]   = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [otp, setOtp]     = useState('')
  const [otpHint, setOtpHint] = useState('')
  const [userId, setUserId]   = useState(null)
  const [userRole, setUserRole] = useState('viewer')
  const [userName, setUserName] = useState('')

  // ── Google (simulated) ──────────────────────────────────────────────────
  const handleGoogleLogin = async () => {
    const simulatedName  = 'Google User'
    const simulatedPhone = '9' + Math.floor(Math.random()*1000000000).toString().padStart(9,'0')
    const simulatedEmail = `user${Date.now()}@gmail.com`
    setLoading(true)
    try {
      const res = await api.post('/signup', {
        name: simulatedName, phone: simulatedPhone,
        email: simulatedEmail, role: 'viewer'
      })
      const data = res.data
      login({ user_id: data.user_id, name: simulatedName, role: data.role, verified: false })
      toast.success('Signed in with Google!')
      navigate('/role')
    } catch (err) {
      // If already exists, just login
      try {
        const res2 = await api.post('/login', { phone: simulatedPhone })
        const d = res2.data
        login({ user_id: d.user_id, name: d.name, role: d.role, verified: d.verified })
        navigate('/role')
      } catch {
        toast.error('Google sign-in failed')
      }
    } finally {
      setLoading(false)
    }
  }

  // ── Phone signup/login — step 1 ─────────────────────────────────────────
  const handlePhoneSubmit = async (e) => {
    e.preventDefault()
    if (!phone || phone.length < 10) {
      toast.error('Enter a valid 10-digit phone number')
      return
    }
    setLoading(true)
    try {
      let res
      if (tab === TAB_SIGNUP) {
        if (!name) { toast.error('Name is required'); return }
        res = await api.post('/signup', { name, phone, email, role: 'viewer' })
      } else {
        res = await api.post('/login', { phone })
      }
      const data = res.data
      setUserId(data.user_id)
      setUserRole(data.role)
      setUserName(data.name || name)
      setOtpHint(data.otp) // demo: show OTP in UI
      setStep(2)
      toast.success(`OTP sent! Demo OTP: ${data.otp}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  // ── OTP verification — step 2 ────────────────────────────────────────────
  const handleOtpSubmit = async (e) => {
    e.preventDefault()
    if (!otp || otp.length !== 6) { toast.error('Enter the 6-digit OTP'); return }
    setLoading(true)
    try {
      const res = await api.post('/verify-otp', { phone, otp })
      const data = res.data
      login({
        user_id: data.user_id,
        name: data.name || userName,
        role: data.role,
        verified: data.verified,
        phone
      })
      toast.success('Verified! Welcome to NewsSure 🎉')
      navigate('/role')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
         style={{
           background: 'radial-gradient(ellipse at 30% 40%, rgba(99,102,241,0.12) 0%, transparent 60%), #0a0a12'
         }}>

      {/* Floating orbs */}
      <div className="fixed top-20 left-10 w-72 h-72 rounded-full opacity-10 animate-float pointer-events-none"
           style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
      <div className="fixed bottom-20 right-10 w-56 h-56 rounded-full opacity-10 animate-float pointer-events-none"
           style={{ background: 'radial-gradient(circle, #ec4899, transparent)', animationDelay:'3s' }} />

      <div className="w-full max-w-md animate-slide-up">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl
                          bg-gradient-to-br from-primary-500 to-accent-500 shadow-2xl mb-4
                          shadow-primary-500/25">
            <FiShield className="text-white text-3xl" />
          </div>
          <h1 className="font-display text-4xl font-bold gradient-text">NewsSure</h1>
          <p className="text-gray-400 mt-1 text-sm">AI-Powered News Verification Platform</p>
        </div>

        <div className="glass-card p-8">

          {step === 1 ? (
            <>
              {/* Tabs */}
              <div className="flex bg-dark-600 rounded-xl p-1 mb-6">
                {[TAB_SIGNUP, TAB_LOGIN].map(t => (
                  <button key={t}
                          onClick={() => { setTab(t); setStep(1) }}
                          className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200
                            ${tab===t ? 'bg-primary-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>
                    {t === TAB_SIGNUP ? 'Sign Up' : 'Login'}
                  </button>
                ))}
              </div>

              {/* Google button */}
              <button onClick={handleGoogleLogin} disabled={loading}
                      className="w-full flex items-center justify-center gap-3 py-3 rounded-xl
                                 bg-white/5 border border-white/15 text-white font-medium text-sm
                                 hover:bg-white/10 transition-all duration-200 mb-4">
                <FcGoogle className="text-xl" />
                Continue with Google
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-gray-500 text-xs">or use phone</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              {/* Phone form */}
              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                {tab === TAB_SIGNUP && (
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input id="signup-name" type="text" placeholder="Full Name" value={name}
                           onChange={e => setName(e.target.value)}
                           className="input-field pl-10" required />
                  </div>
                )}
                <div className="relative">
                  <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input id="phone-input" type="tel" placeholder="Phone Number (10 digits)" value={phone}
                         onChange={e => setPhone(e.target.value.replace(/\D/,''))}
                         maxLength={10}
                         className="input-field pl-10" required />
                </div>
                {tab === TAB_SIGNUP && (
                  <div className="relative">
                    <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input id="signup-email" type="email" placeholder="Email (optional)" value={email}
                           onChange={e => setEmail(e.target.value)}
                           className="input-field pl-10" />
                  </div>
                )}
                <button type="submit" disabled={loading}
                        className="btn-primary w-full flex items-center justify-center gap-2">
                  {loading ? 'Please wait…' : (tab === TAB_SIGNUP ? 'Create Account' : 'Send OTP')}
                  {!loading && <FiArrowRight />}
                </button>
              </form>
            </>
          ) : (

            /* OTP Step */
            <form onSubmit={handleOtpSubmit} className="space-y-6">
              <div className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-primary-500/10 border border-primary-500/20
                                flex items-center justify-center mx-auto mb-3">
                  <FiKey className="text-primary-400 text-2xl" />
                </div>
                <h2 className="font-display text-xl font-bold text-white">Enter OTP</h2>
                <p className="text-sm text-gray-400 mt-1">Sent to <span className="text-white">{phone}</span></p>
                {otpHint && (
                  <div className="mt-2 px-4 py-2 rounded-lg bg-primary-500/10 border border-primary-500/20">
                    <p className="text-xs text-gray-400">Demo OTP: <span className="text-primary-300 font-bold text-lg tracking-widest">{otpHint}</span></p>
                  </div>
                )}
              </div>

              <div className="relative">
                <input id="otp-input" type="text" placeholder="6-digit OTP"
                       value={otp} onChange={e => setOtp(e.target.value.replace(/\D/,''))}
                       maxLength={6}
                       className="input-field text-center text-2xl tracking-widest font-bold" />
              </div>

              <button type="submit" disabled={loading}
                      className="btn-primary w-full flex items-center justify-center gap-2">
                {loading ? 'Verifying…' : 'Verify OTP'}
                {!loading && <FiArrowRight />}
              </button>

              <button type="button" onClick={() => setStep(1)}
                      className="w-full text-center text-sm text-gray-500 hover:text-gray-300 transition-colors">
                ← Back
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
