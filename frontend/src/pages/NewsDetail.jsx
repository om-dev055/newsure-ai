import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import toast from 'react-hot-toast'
import Loader from '../components/Loader'
import {
  FiHeart, FiMapPin, FiClock, FiArrowLeft,
  FiUser, FiEyeOff, FiCheckCircle, FiAlertCircle
} from 'react-icons/fi'

const PLACEHOLDER = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&q=80'

export default function NewsDetail() {
  const { id }     = useParams()
  const { user }   = useAuth()
  const navigate   = useNavigate()

  const [news, setNews]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [liking, setLiking]   = useState(false)
  const [liked, setLiked]     = useState(false)

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await api.get(`/news/${id}`)
        setNews(res.data)
      } catch {
        toast.error('News not found')
        navigate('/')
      } finally {
        setLoading(false)
      }
    }
    fetchNews()
  }, [id, navigate])

  const handleLike = async () => {
    if (liking || liked) return
    setLiking(true)
    try {
      const res = await api.post('/like-news', { news_id: news.id, user_id: user?.user_id })
      if (res.data.liked) {
        setNews(prev => ({ ...prev, likes: res.data.likes }))
        setLiked(true)
        toast.success('Liked!')
      } else {
        toast('Already liked', { icon: '👍' })
      }
    } catch {
      toast.error('Could not like')
    } finally {
      setLiking(false)
    }
  }

  const timeAgo = (ts) => {
    if (!ts) return ''
    const d = new Date(ts)
    const diff = Math.floor((Date.now() - d) / 60000)
    if (diff < 1) return 'just now'
    if (diff < 60) return `${diff} minutes ago`
    if (diff < 1440) return `${Math.floor(diff/60)} hours ago`
    return d.toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })
  }

  if (loading) return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <Loader text="Loading story…" />
    </main>
  )

  if (!news) return null

  const imgSrc = news.image
    ? `http://localhost:5000/uploads/${news.image}`
    : PLACEHOLDER

  const isVerified = news.status === 'Verified'

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 animate-fade-in">

      {/* Back */}
      <button onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6 group">
        <FiArrowLeft className="group-hover:-translate-x-1 transition-transform duration-200" />
        Back to News
      </button>

      <article className="glass-card overflow-hidden">

        {/* Hero image */}
        <div className="relative h-64 sm:h-80 overflow-hidden">
          <img src={imgSrc} alt={news.title}
               className="w-full h-full object-cover"
               onError={e => { e.target.src = PLACEHOLDER }} />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-800 via-dark-800/40 to-transparent" />

          {/* Status badge */}
          <div className="absolute top-4 left-4">
            {isVerified
              ? <span className="badge-verified"><FiCheckCircle /> Verified</span>
              : <span className="badge-review"><FiAlertCircle /> Under Review</span>}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8">

          {/* Title */}
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight mb-4">
            {news.title}
          </h1>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-4 pb-5 mb-5 border-b border-white/8 text-sm text-gray-400">
            {news.location && (
              <div className="flex items-center gap-1.5">
                <FiMapPin className="text-primary-400" />
                <span>{news.location}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <FiClock className="text-gray-500" />
              <span>{timeAgo(news.created_at)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {news.anonymous
                ? <><FiEyeOff className="text-gray-500" /><span>Anonymous Reporter</span></>
                : <><FiUser className="text-primary-400" /><span>Verified Reporter</span></>
              }
            </div>
          </div>

          {/* Body */}
          <div className="prose prose-invert max-w-none">
            <p className="text-gray-300 text-base leading-relaxed whitespace-pre-wrap">
              {news.description}
            </p>
          </div>

          {/* Extra file download */}
          {news.extra_file && (
            <div className="mt-6 p-4 rounded-xl bg-dark-600 border border-white/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-500/10 border border-primary-500/20
                              flex items-center justify-center shrink-0">
                📎
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{news.extra_file}</p>
                <p className="text-xs text-gray-500">Attached document</p>
              </div>
              <a href={`http://localhost:5000/uploads/${news.extra_file}`}
                 target="_blank" rel="noopener noreferrer"
                 className="text-xs text-primary-400 font-medium hover:text-primary-300 transition-colors shrink-0">
                Download
              </a>
            </div>
          )}

          {/* Like + share section */}
          <div className="mt-6 pt-5 border-t border-white/8 flex items-center justify-between">
            <button onClick={handleLike}
                    id="like-btn"
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium
                                border transition-all duration-200
                                ${liked
                                  ? 'bg-accent-500/20 border-accent-500/30 text-accent-400'
                                  : 'bg-white/5 border-white/15 text-gray-400 hover:bg-accent-500/15 hover:border-accent-500/25 hover:text-accent-400'
                                }
                                ${liking ? 'animate-pulse' : ''}`}>
              <FiHeart className={liked ? 'fill-current' : ''} />
              <span>{news.likes}</span>
              <span className="text-xs opacity-60">likes</span>
            </button>

            <div className="flex flex-col items-end">
              <div className={`text-xs font-semibold px-3 py-1 rounded-full
                               ${isVerified
                                 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                 : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                {isVerified ? '✓ AI Verified' : '⏳ Pending Review'}
              </div>
              <p className="text-xs text-gray-500 mt-1">by NewsSure AI</p>
            </div>
          </div>
        </div>
      </article>
    </main>
  )
}
