import { Link } from 'react-router-dom'
import { useState } from 'react'
import { FiHeart, FiMapPin, FiClock, FiArrowRight } from 'react-icons/fi'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const PLACEHOLDER = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80'

export default function NewsCard({ news, onLike }) {
  const { user } = useAuth()
  const [likes, setLikes] = useState(news.likes || 0)
  const [liking, setLiking] = useState(false)

  const handleLike = async (e) => {
    e.preventDefault()
    if (liking) return
    setLiking(true)
    try {
      const res = await api.post('/like-news', { news_id: news.id, user_id: user?.user_id })
      if (res.data.liked) {
        setLikes(res.data.likes)
        toast.success('Liked!')
        onLike?.()
      } else {
        toast('Already liked', { icon: '👍' })
      }
    } catch {
      toast.error('Could not like')
    } finally {
      setLiking(false)
    }
  }

  const imgSrc = news.image
    ? `http://localhost:5000/uploads/${news.image}`
    : PLACEHOLDER

  const timeAgo = (ts) => {
    const d = new Date(ts)
    const diff = Math.floor((Date.now() - d) / 60000)
    if (diff < 1) return 'just now'
    if (diff < 60) return `${diff}m ago`
    if (diff < 1440) return `${Math.floor(diff/60)}h ago`
    return `${Math.floor(diff/1440)}d ago`
  }

  return (
    <Link to={`/news/${news.id}`}
          className="group glass-card overflow-hidden flex flex-col
                     hover:border-primary-500/30 hover:-translate-y-1
                     transition-all duration-300 cursor-pointer">

      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        <img src={imgSrc} alt={news.title}
             className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
             onError={e => { e.target.src = PLACEHOLDER }} />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-800/80 to-transparent" />

        {/* Status badge */}
        <div className="absolute top-3 left-3">
          {news.status === 'Verified'
            ? <span className="badge-verified">✓ Verified</span>
            : <span className="badge-review">⏳ Under Review</span>}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        <h3 className="font-display font-semibold text-white text-base leading-snug
                       line-clamp-2 group-hover:text-primary-300 transition-colors duration-200">
          {news.title}
        </h3>

        <p className="text-gray-400 text-sm line-clamp-2 flex-1">{news.description}</p>

        {/* Meta */}
        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <div className="flex items-center gap-3 text-xs text-gray-500">
            {news.location && (
              <span className="flex items-center gap-1">
                <FiMapPin className="text-primary-400" />
                {news.location}
              </span>
            )}
            <span className="flex items-center gap-1">
              <FiClock className="text-gray-600" />
              {timeAgo(news.created_at)}
            </span>
          </div>

          {/* Like btn */}
          <button onClick={handleLike}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                             bg-white/5 hover:bg-accent-500/20 hover:text-accent-400
                             border border-white/10 hover:border-accent-500/30
                             transition-all duration-200 text-gray-400">
            <FiHeart className={liking ? 'animate-pulse' : ''} />
            {likes}
          </button>
        </div>
      </div>

      {/* Read more hover strip */}
      <div className="flex items-center gap-1 px-4 py-2.5 bg-primary-600/10 border-t border-primary-500/10
                      text-xs text-primary-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        Read full story <FiArrowRight className="ml-auto" />
      </div>
    </Link>
  )
}
