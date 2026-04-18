import { useState, useEffect, useCallback } from 'react'
import { FiTrendingUp, FiClock, FiZap } from 'react-icons/fi'
import api from '../api/axios'
import NewsCard from '../components/NewsCard'
import SearchBar from '../components/SearchBar'
import Loader from '../components/Loader'

export default function HomePage() {
  const [trending, setTrending]   = useState([])
  const [latest, setLatest]       = useState([])
  const [searched, setSearched]   = useState(null)
  const [loading, setLoading]     = useState(true)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const [tRes, lRes] = await Promise.all([
        api.get('/get-trending'),
        api.get('/get-news'),
      ])
      setTrending(tRes.data)
      setLatest(lRes.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const handleSearch = async ({ keyword, location }) => {
    if (!keyword && !location) { setSearched(null); return }
    setLoading(true)
    try {
      const res = await api.get('/search-news', { params: { keyword, location } })
      setSearched(res.data)
    } finally {
      setLoading(false)
    }
  }

  const displayList = searched ?? latest

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">

      {/* Hero */}
      <section className="relative rounded-3xl overflow-hidden p-8 sm:p-12 text-center"
               style={{
                 background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(236,72,153,0.08) 100%)',
                 border: '1px solid rgba(255,255,255,0.06)'
               }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full opacity-10 animate-float"
               style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
          <div className="absolute -bottom-10 -right-10 w-48 h-48 rounded-full opacity-10 animate-float"
               style={{ background: 'radial-gradient(circle, #ec4899, transparent)', animationDelay:'3s' }} />
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full
                          bg-primary-500/10 border border-primary-500/20 mb-4">
            <FiZap className="text-primary-400 text-xs animate-pulse" />
            <span className="text-primary-300 text-xs font-medium">AI-Verified News</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-3">
            News You Can <span className="gradient-text">Trust</span>
          </h1>
          <p className="text-gray-400 text-lg mb-8 max-w-xl mx-auto">
            Every story is verified by AI — NLP analysis, image validation, and source matching.
          </p>
          <div className="max-w-2xl mx-auto">
            <SearchBar onSearch={handleSearch} />
          </div>
        </div>
      </section>

      {/* Search results banner */}
      {searched !== null && (
        <div className="flex items-center justify-between px-1">
          <p className="text-gray-300">
            Found <span className="text-white font-semibold">{searched.length}</span> result{searched.length !== 1 ? 's' : ''}
          </p>
          <button onClick={() => setSearched(null)}
                  className="text-sm text-primary-400 hover:text-primary-300 transition-colors">
            Clear search
          </button>
        </div>
      )}

      {loading ? (
        <Loader text="Fetching verified news…" />
      ) : (
        <>
          {/* Trending */}
          {!searched && trending.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-lg bg-accent-500/15 border border-accent-500/20
                                flex items-center justify-center">
                  <FiTrendingUp className="text-accent-400 text-sm" />
                </div>
                <div>
                  <h2 className="section-title">Trending Now</h2>
                  <p className="text-xs text-gray-500">Most liked verified stories</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {trending.map(n => (
                  <NewsCard key={n.id} news={n} onLike={fetchAll} />
                ))}
              </div>
            </section>
          )}

          {/* Latest / Search results */}
          <section>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg bg-primary-500/15 border border-primary-500/20
                              flex items-center justify-center">
                <FiClock className="text-primary-400 text-sm" />
              </div>
              <div>
                <h2 className="section-title">
                  {searched ? 'Search Results' : 'Latest Verified News'}
                </h2>
                <p className="text-xs text-gray-500">
                  {searched ? `${searched.length} articles found` : 'Freshly verified stories'}
                </p>
              </div>
            </div>

            {displayList.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <p className="text-3xl mb-3">🔍</p>
                <p className="text-gray-400 font-medium">
                  {searched ? 'No matching news found' : 'No verified news yet'}
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  {searched ? 'Try different keywords or location' : 'Check back soon!'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {displayList.map(n => (
                  <NewsCard key={n.id} news={n} onLike={fetchAll} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  )
}
