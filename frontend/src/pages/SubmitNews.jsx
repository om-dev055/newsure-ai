import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import toast from 'react-hot-toast'
import {
  FiSend, FiMapPin, FiImage, FiFileText,
  FiEyeOff, FiCheckCircle, FiAlertCircle, FiX
} from 'react-icons/fi'

export default function SubmitNews() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [title, setTitle]       = useState('')
  const [desc, setDesc]         = useState('')
  const [location, setLocation] = useState('')
  const [image, setImage]       = useState(null)
  const [extra, setExtra]       = useState(null)
  const [anon, setAnon]         = useState(false)
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)   // submission result
  const [imagePreview, setImagePreview] = useState(null)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(file)
    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title || !desc) { toast.error('Title and description are required'); return }

    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('title', title)
      fd.append('description', desc)
      fd.append('location', location)
      fd.append('reporter_id', user.user_id)
      fd.append('anonymous', anon)
      if (image) fd.append('image', image)
      if (extra) fd.append('extra_file', extra)

      const res = await api.post('/submit-news', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResult(res.data)
      toast.success('News submitted!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed')
    } finally {
      setLoading(false)
    }
  }

  // ── Success state ─────────────────────────────────────────────────────────
  if (result) {
    const verified = result.status === 'Verified'
    return (
      <main className="max-w-xl mx-auto px-4 py-16 text-center animate-slide-up">
        <div className={`w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center
                         ${verified ? 'bg-emerald-500/15 border border-emerald-500/20' : 'bg-amber-500/15 border border-amber-500/20'}`}>
          {verified
            ? <FiCheckCircle className="text-emerald-400 text-4xl" />
            : <FiAlertCircle className="text-amber-400 text-4xl" />
          }
        </div>
        <h1 className="font-display text-3xl font-bold text-white mb-2">
          {verified ? 'News Verified!' : 'Under Review'}
        </h1>
        <p className="text-gray-400 mb-6">
          {verified
            ? 'Your story passed AI verification and is now live on the platform.'
            : 'Our AI flagged some content. Your story is queued for manual review.'}
        </p>

        {/* Verification report */}
        <div className="glass-card p-5 text-left mb-6 space-y-3">
          <h3 className="font-semibold text-white text-sm">Verification Report</h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">NLP Analysis</span>
              <span className={result.verification_report?.nlp?.suspicious ? 'text-red-400' : 'text-emerald-400'}>
                {result.verification_report?.nlp?.suspicious ? '⚠ Suspicious content detected' : '✓ Clean'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Image Validation</span>
              <span className={result.verification_report?.image?.valid ? 'text-emerald-400' : 'text-amber-400'}>
                {result.verification_report?.image?.valid ? '✓ Valid' : '⚠ Issue detected'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Source Match</span>
              <span className={result.verification_report?.db_match?.trusted ? 'text-emerald-400' : 'text-amber-400'}>
                {result.verification_report?.db_match?.trusted
                  ? `✓ ${result.verification_report.db_match.matched_keywords.slice(0,3).join(', ')}`
                  : '⚠ No trusted keywords'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={() => { setResult(null); setTitle(''); setDesc(''); setLocation(''); setImage(null); setExtra(null); setImagePreview(null) }}
                  className="btn-secondary flex-1">
            Submit Another
          </button>
          <button onClick={() => navigate('/')} className="btn-primary flex-1">
            Go to Home
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">

      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full
                        bg-primary-500/10 border border-primary-500/20 mb-3">
          <FiSend className="text-primary-400 text-xs" />
          <span className="text-primary-300 text-xs font-medium">Reporter Dashboard</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-white">Submit a News Story</h1>
        <p className="text-gray-400 mt-1 text-sm">All submissions are AI-verified before publication.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-8 space-y-5">

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5" htmlFor="news-title">
            News Title <span className="text-red-400">*</span>
          </label>
          <input id="news-title" type="text" placeholder="Enter a clear, descriptive headline"
                 value={title} onChange={e => setTitle(e.target.value)}
                 className="input-field" required />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5" htmlFor="news-desc">
            Description <span className="text-red-400">*</span>
          </label>
          <textarea id="news-desc" rows={5}
                    placeholder="Write the full news story with accurate details…"
                    value={desc} onChange={e => setDesc(e.target.value)}
                    className="input-field resize-none" required />
          <p className="text-xs text-gray-500 mt-1 text-right">{desc.length} chars</p>
        </div>

        {/* Location */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-300 mb-1.5" htmlFor="news-location">
            Location
          </label>
          <div className="relative">
            <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input id="news-location" type="text" placeholder="City, State or Region"
                   value={location} onChange={e => setLocation(e.target.value)}
                   className="input-field pl-10" />
          </div>
        </div>

        {/* Image upload */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            <FiImage className="inline mr-1" /> Image / Video
          </label>
          {imagePreview ? (
            <div className="relative rounded-xl overflow-hidden border border-white/10">
              <img src={imagePreview} alt="preview" className="w-full h-40 object-cover" />
              <button type="button" onClick={() => { setImage(null); setImagePreview(null) }}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-dark-800/80 text-gray-400
                                 hover:text-white transition-colors">
                <FiX />
              </button>
            </div>
          ) : (
            <label htmlFor="news-image"
                   className="flex flex-col items-center justify-center gap-2 p-6
                              border-2 border-dashed border-white/15 rounded-xl cursor-pointer
                              hover:border-primary-500/50 hover:bg-primary-500/5 transition-all duration-200">
              <FiImage className="text-gray-500 text-2xl" />
              <p className="text-sm text-gray-500">Click to upload (JPG, PNG, MP4)</p>
            </label>
          )}
          <input id="news-image" type="file" accept="image/*,video/*" className="hidden"
                 onChange={handleImageChange} />
        </div>

        {/* Extra file */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5" htmlFor="news-extra">
            <FiFileText className="inline mr-1" /> Extra File (optional)
          </label>
          <label htmlFor="news-extra"
                 className="flex items-center gap-3 p-4 border border-white/10 rounded-xl cursor-pointer
                            hover:bg-white/5 transition-all duration-200">
            <FiFileText className="text-gray-500" />
            <span className="text-sm text-gray-400">{extra ? extra.name : 'Upload PDF, Doc…'}</span>
            {extra && (
              <button type="button" onClick={(e) => { e.preventDefault(); setExtra(null) }}
                      className="ml-auto text-gray-500 hover:text-red-400 transition-colors">
                <FiX />
              </button>
            )}
          </label>
          <input id="news-extra" type="file" accept=".pdf,.doc,.docx" className="hidden"
                 onChange={e => setExtra(e.target.files[0])} />
        </div>

        {/* Anonymous toggle */}
        <label className="flex items-center gap-3 p-4 rounded-xl border border-white/10
                          hover:bg-white/5 cursor-pointer transition-all duration-200 group">
          <div className={`w-10 h-6 rounded-full transition-all duration-300 relative
                           ${anon ? 'bg-primary-600' : 'bg-dark-600 border border-white/15'}`}>
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300
                             ${anon ? 'left-5' : 'left-1'}`} />
          </div>
          <input type="checkbox" checked={anon} onChange={e => setAnon(e.target.checked)}
                 id="anon-checkbox" className="hidden" />
          <div>
            <p className="text-sm font-medium text-white flex items-center gap-2">
              <FiEyeOff className="text-gray-400" /> Submit Anonymously
            </p>
            <p className="text-xs text-gray-500">Your identity will be hidden from readers</p>
          </div>
        </label>

        {/* Submit */}
        <button type="submit" disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base">
          {loading ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Running AI Verification…
            </>
          ) : (
            <><FiSend /> Submit News for Verification</>
          )}
        </button>
      </form>
    </main>
  )
}
