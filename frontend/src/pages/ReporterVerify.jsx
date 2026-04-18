import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import toast from 'react-hot-toast'
import {
  FiShield, FiPhone, FiCreditCard, FiUpload, FiFileText,
  FiCheckCircle, FiArrowRight, FiArrowLeft, FiEdit2
} from 'react-icons/fi'

const STEPS = [
  { id: 1, label: 'Phone OTP',    icon: FiPhone },
  { id: 2, label: 'Aadhaar No.',  icon: FiCreditCard },
  { id: 3, label: 'PAN No.',      icon: FiCreditCard },
  { id: 4, label: 'Upload Docs',  icon: FiUpload },
  { id: 5, label: 'Terms',        icon: FiFileText },
  { id: 6, label: 'Signature',    icon: FiEdit2 },
]

export default function ReporterVerify() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()

  const [step, setStep]         = useState(1)
  const [loading, setLoading]   = useState(false)

  // Step 1 — OTP
  const [phone, setPhone]       = useState(user?.phone || '')
  const [otp, setOtp]           = useState('')
  const [otpSent, setOtpSent]   = useState(false)
  const [otpHint, setOtpHint]   = useState('')

  // Step 2 & 3
  const [aadhaar, setAadhaar]   = useState('')
  const [pan, setPan]           = useState('')

  // Step 4 — file uploads
  const [aadhaarImg, setAadhaarImg] = useState(null)
  const [panImg, setPanImg]         = useState(null)

  // Step 5 — T&C
  const [agreed, setAgreed]     = useState(false)

  // Step 6 — Signature canvas
  const canvasRef               = useRef(null)
  const [drawing, setDrawing]   = useState(false)
  const [signed, setSigned]     = useState(false)
  const lastPos                 = useRef(null)

  // ── Canvas drawing ──────────────────────────────────────────────────────
  useEffect(() => {
    if (step !== 6) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#16162a'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [step])

  const getCanvasPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  const startDraw = (e) => {
    e.preventDefault()
    setDrawing(true)
    lastPos.current = getCanvasPos(e, canvasRef.current)
  }

  const draw = (e) => {
    e.preventDefault()
    if (!drawing) return
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    const pos    = getCanvasPos(e, canvas)
    ctx.beginPath()
    ctx.moveTo(lastPos.current.x, lastPos.current.y)
    ctx.lineTo(pos.x, pos.y)
    ctx.strokeStyle = '#818cf8'
    ctx.lineWidth   = 2.5
    ctx.lineCap     = 'round'
    ctx.stroke()
    lastPos.current = pos
    setSigned(true)
  }

  const stopDraw = () => setDrawing(false)

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')
    ctx.fillStyle = '#16162a'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setSigned(false)
  }

  // ── Step handlers ────────────────────────────────────────────────────────
  const sendOtp = async () => {
    if (!phone || phone.length < 10) { toast.error('Enter 10-digit phone'); return }
    setLoading(true)
    try {
      const res = await api.post('/login', { phone })
      setOtpHint(res.data.otp)
      setOtpSent(true)
      toast.success(`OTP sent! Demo: ${res.data.otp}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async () => {
    setLoading(true)
    try {
      await api.post('/verify-otp', { phone, otp })
      toast.success('Phone verified!')
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  const validateAadhaar = () => {
    if (!/^\d{12}$/.test(aadhaar)) { toast.error('Aadhaar must be 12 digits'); return }
    setStep(3)
  }

  const validatePan = () => {
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan)) {
      toast.error('Invalid PAN format (e.g. ABCDE1234F)')
      return
    }
    setStep(4)
  }

  const validateUploads = () => {
    if (!aadhaarImg || !panImg) { toast.error('Upload both Aadhaar and PAN images'); return }
    setStep(5)
  }

  // ── Final submission ─────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!signed) { toast.error('Please provide your digital signature'); return }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('user_id', user.user_id)
      fd.append('aadhaar', aadhaar)
      fd.append('pan', pan)
      fd.append('aadhaar_image', aadhaarImg)
      fd.append('pan_image', panImg)

      await api.post('/reporter-verify', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      updateUser({ role: 'reporter', verified: true })
      toast.success('Reporter verification complete! 🎉')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  // ── Progress bar ─────────────────────────────────────────────────────────
  const progress = ((step - 1) / (STEPS.length - 1)) * 100

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12"
         style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(99,102,241,0.1) 0%, transparent 60%), #0a0a12' }}>

      <div className="w-full max-w-xl animate-slide-up">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full
                          bg-accent-500/10 border border-accent-500/20 mb-4">
            <FiShield className="text-accent-400 text-sm" />
            <span className="text-accent-300 text-sm font-medium">Reporter Verification</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white">Verify Your Identity</h1>
          <p className="text-gray-400 mt-1 text-sm">Complete all steps to unlock reporter access</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-between mb-2 px-1">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1">
              <div className={`step-dot ${step > s.id ? 'done' : step === s.id ? 'active' : 'pending'}`}>
                {step > s.id ? <FiCheckCircle /> : s.id}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 transition-all duration-500
                  ${step > s.id ? 'bg-emerald-600' : 'bg-dark-600'}`} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between mb-6 px-1">
          {STEPS.map(s => (
            <span key={s.id} className={`text-[9px] font-medium ${step === s.id ? 'text-primary-300' : 'text-gray-600'}`}>
              {s.label}
            </span>
          ))}
        </div>

        {/* Card */}
        <div className="glass-card p-8">

          {/* ── STEP 1: OTP ──────────────────────────────────────────────── */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="font-display text-xl font-bold text-white">Phone Verification</h2>
              <p className="text-gray-400 text-sm">Verify your phone number to get started</p>

              <input type="tel" placeholder="Phone Number" value={phone}
                     onChange={e => setPhone(e.target.value.replace(/\D/,''))}
                     maxLength={10} className="input-field" id="verify-phone" />

              {!otpSent ? (
                <button onClick={sendOtp} disabled={loading} className="btn-primary w-full">
                  {loading ? 'Sending…' : 'Send OTP'}
                </button>
              ) : (
                <>
                  {otpHint && (
                    <div className="px-4 py-2.5 rounded-xl bg-primary-500/10 border border-primary-500/20 text-center">
                      <p className="text-xs text-gray-400">Demo OTP:</p>
                      <p className="text-2xl font-bold tracking-widest text-primary-300">{otpHint}</p>
                    </div>
                  )}
                  <input type="text" placeholder="Enter 6-digit OTP" value={otp}
                         onChange={e => setOtp(e.target.value.replace(/\D/,''))}
                         maxLength={6} className="input-field text-center text-xl tracking-widest font-bold"
                         id="verify-otp" />
                  <button onClick={verifyOtp} disabled={loading}
                          className="btn-primary w-full flex items-center justify-center gap-2">
                    {loading ? 'Verifying…' : 'Verify OTP'} <FiArrowRight />
                  </button>
                </>
              )}
            </div>
          )}

          {/* ── STEP 2: Aadhaar ──────────────────────────────────────────── */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="font-display text-xl font-bold text-white">Aadhaar Number</h2>
              <p className="text-gray-400 text-sm">Enter your 12-digit Aadhaar number</p>
              <input type="text" placeholder="XXXX XXXX XXXX" value={aadhaar}
                     onChange={e => setAadhaar(e.target.value.replace(/\D/,''))}
                     maxLength={12} className="input-field text-center tracking-widest text-lg font-mono"
                     id="aadhaar-input" />
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                <FiShield className="text-emerald-400 shrink-0" />
                <p className="text-xs text-gray-400">Your Aadhaar data is encrypted and never shared with third parties.</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                  <FiArrowLeft /> Back
                </button>
                <button onClick={validateAadhaar} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  Next <FiArrowRight />
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: PAN ──────────────────────────────────────────────── */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="font-display text-xl font-bold text-white">PAN Card Number</h2>
              <p className="text-gray-400 text-sm">Enter your PAN in format: ABCDE1234F</p>
              <input type="text" placeholder="ABCDE1234F" value={pan}
                     onChange={e => setPan(e.target.value.toUpperCase())}
                     maxLength={10} className="input-field text-center tracking-widest text-lg font-mono uppercase"
                     id="pan-input" />
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                  <FiArrowLeft /> Back
                </button>
                <button onClick={validatePan} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  Next <FiArrowRight />
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 4: Upload ───────────────────────────────────────────── */}
          {step === 4 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="font-display text-xl font-bold text-white">Upload Documents</h2>
              <p className="text-gray-400 text-sm">Upload photos of your Aadhaar and PAN cards</p>

              {[
                { label: 'Aadhaar Card Image', state: aadhaarImg, setter: setAadhaarImg, id: 'aadhaar-upload' },
                { label: 'PAN Card Image',     state: panImg,     setter: setPanImg,     id: 'pan-upload'    },
              ].map(({ label, state, setter, id }) => (
                <div key={id}>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">{label}</label>
                  <label htmlFor={id}
                         className="flex flex-col items-center justify-center gap-2 p-5
                                    border-2 border-dashed border-white/15 rounded-xl cursor-pointer
                                    hover:border-primary-500/50 hover:bg-primary-500/5 transition-all duration-200">
                    {state ? (
                      <div className="text-center">
                        <FiCheckCircle className="text-emerald-400 text-2xl mx-auto mb-1" />
                        <p className="text-sm text-emerald-300 font-medium">{state.name}</p>
                      </div>
                    ) : (
                      <>
                        <FiUpload className="text-gray-500 text-2xl" />
                        <p className="text-sm text-gray-500">Click to upload (JPG, PNG)</p>
                      </>
                    )}
                  </label>
                  <input id={id} type="file" accept="image/*" className="hidden"
                         onChange={e => setter(e.target.files[0])} />
                </div>
              ))}

              <div className="flex gap-3">
                <button onClick={() => setStep(3)} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                  <FiArrowLeft /> Back
                </button>
                <button onClick={validateUploads} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  Next <FiArrowRight />
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 5: Terms ────────────────────────────────────────────── */}
          {step === 5 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="font-display text-xl font-bold text-white">Terms & Conditions</h2>
              <div className="h-48 overflow-y-auto rounded-xl bg-dark-600 border border-white/10 p-4
                              text-sm text-gray-400 space-y-3 leading-relaxed">
                <p><strong className="text-white">1. Accuracy:</strong> Reporters must only submit news that is factual and verifiable. Deliberately submitting false information may result in account suspension.</p>
                <p><strong className="text-white">2. Identity:</strong> Your identity documents are used solely for verification and stored securely with encryption.</p>
                <p><strong className="text-white">3. AI Verification:</strong> All submitted news undergoes automated NLP and image analysis before publication. The final status is determined by our AI system.</p>
                <p><strong className="text-white">4. Anonymity:</strong> You may choose to submit news anonymously; however, your identity is still verified internally for accountability.</p>
                <p><strong className="text-white">5. Content:</strong> Do not submit content that is defamatory, hateful, or violates any applicable law.</p>
                <p><strong className="text-white">6. Rights:</strong> By submitting content, you grant NewsSure a non-exclusive license to display and distribute your news story on the platform.</p>
              </div>
              <label className="flex items-start gap-3 cursor-pointer group">
                <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}
                       id="terms-checkbox"
                       className="mt-0.5 w-4 h-4 rounded accent-primary-500" />
                <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                  I have read and agree to the Terms & Conditions
                </span>
              </label>
              <div className="flex gap-3">
                <button onClick={() => setStep(4)} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                  <FiArrowLeft /> Back
                </button>
                <button onClick={() => { if (!agreed) { toast.error('Please accept T&C'); return } setStep(6) }}
                        className="btn-primary flex-1 flex items-center justify-center gap-2">
                  Next <FiArrowRight />
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 6: Signature ────────────────────────────────────────── */}
          {step === 6 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="font-display text-xl font-bold text-white">Digital Signature</h2>
              <p className="text-gray-400 text-sm">Draw your signature in the box below using your mouse or finger</p>

              <div className="rounded-xl overflow-hidden border border-white/15">
                <canvas ref={canvasRef} width={460} height={140}
                        id="signature-canvas"
                        className="w-full touch-none cursor-crosshair"
                        onMouseDown={startDraw} onMouseMove={draw}
                        onMouseUp={stopDraw} onMouseLeave={stopDraw}
                        onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={stopDraw} />
              </div>

              <div className="flex items-center justify-between">
                <p className={`text-xs ${signed ? 'text-emerald-400' : 'text-gray-500'}`}>
                  {signed ? '✓ Signature captured' : 'Draw to sign…'}
                </p>
                <button onClick={clearCanvas} className="text-xs text-gray-500 hover:text-white transition-colors">
                  Clear
                </button>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(5)} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                  <FiArrowLeft /> Back
                </button>
                <button onClick={handleSubmit} disabled={loading}
                        className="btn-accent flex-1 flex items-center justify-center gap-2">
                  {loading ? 'Submitting…' : 'Complete Verification'}
                  {!loading && <FiCheckCircle />}
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Step label */}
        <p className="text-center text-sm text-gray-500 mt-4">
          Step {step} of {STEPS.length} — <span className="text-gray-400">{STEPS[step-1].label}</span>
        </p>
      </div>
    </div>
  )
}
