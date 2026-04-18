import { useState } from 'react'
import { FiSearch, FiMapPin, FiX } from 'react-icons/fi'

export default function SearchBar({ onSearch }) {
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch({ keyword, location })
  }

  const handleClear = () => {
    setKeyword('')
    setLocation('')
    onSearch({ keyword: '', location: '' })
  }

  return (
    <form onSubmit={handleSubmit}
          className="glass-card p-3 flex flex-col sm:flex-row gap-2 items-stretch">

      {/* Keyword */}
      <div className="relative flex-1">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
        <input
          type="text"
          placeholder="Search news, topics…"
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          className="input-field pl-9 py-2.5 text-sm"
          id="search-keyword"
        />
      </div>

      {/* Location */}
      <div className="relative flex-1">
        <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
        <input
          type="text"
          placeholder="Filter by location…"
          value={location}
          onChange={e => setLocation(e.target.value)}
          className="input-field pl-9 py-2.5 text-sm"
          id="search-location"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-2">
        {(keyword || location) && (
          <button type="button" onClick={handleClear}
                  className="px-3 py-2.5 rounded-xl text-sm text-gray-400
                             hover:text-white hover:bg-white/10 transition-all duration-200
                             border border-white/10 flex items-center gap-1">
            <FiX />
          </button>
        )}
        <button type="submit"
                className="btn-primary py-2.5 px-6 text-sm flex items-center gap-2">
          <FiSearch /> Search
        </button>
      </div>
    </form>
  )
}
