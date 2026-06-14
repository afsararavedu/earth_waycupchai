import { useState } from 'react'
import { Search, Menu, X, Leaf } from 'lucide-react'

const CATEGORIES = [
  { key: 'all',          label: 'All Research' },
  { key: 'soil',         label: 'Soil Science' },
  { key: 'water',        label: 'Water' },
  { key: 'climate',      label: 'Climate' },
  { key: 'agriculture',  label: 'Agriculture' },
  { key: 'biodiversity', label: 'Biodiversity' },
  { key: 'food_security',label: 'Food Security' },
]

export default function Header({ activeCategory, onCategory, onSearch }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen]  = useState(false)
  const [query, setQuery]            = useState('')

  function handleSearch(e) {
    e.preventDefault()
    onSearch(query)
    setSearchOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 bg-earth-dark shadow-lg">
      {/* Top bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2 shrink-0">
          <img src="/waycup-logo.jpg" alt="WayCup Chai" className="h-9 w-9 rounded-full object-cover border-2 border-earth-light" />
          <div className="leading-tight">
            <span className="block text-white font-display font-bold text-lg leading-none">WayCup Earth</span>
            <span className="block text-earth-light text-xs">Environmental Research Portal</span>
          </div>
        </a>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center">
          {CATEGORIES.map(cat => (
            <button
              key={cat.key}
              onClick={() => onCategory(cat.key)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat.key
                  ? 'bg-earth-light text-earth-dark'
                  : 'text-earth-pale hover:text-white hover:bg-earth-mid'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSearchOpen(v => !v)}
            className="p-2 text-earth-pale hover:text-white transition-colors"
          >
            <Search size={20} />
          </button>
          <button
            onClick={() => setMobileOpen(v => !v)}
            className="lg:hidden p-2 text-earth-pale hover:text-white"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="bg-earth-mid px-4 py-2">
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2">
            <input
              autoFocus
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search soil, water, climate research…"
              className="flex-1 px-4 py-2 rounded-lg bg-earth-dark text-white placeholder-earth-pale/60 border border-earth-light/30 focus:outline-none focus:border-earth-light text-sm"
            />
            <button type="submit" className="px-4 py-2 bg-waycup-orange text-white rounded-lg text-sm font-medium hover:bg-waycup-light transition-colors">
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="lg:hidden bg-earth-mid border-t border-earth-light/20 px-4 py-3 flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.key}
              onClick={() => { onCategory(cat.key); setMobileOpen(false) }}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat.key
                  ? 'bg-earth-light text-earth-dark'
                  : 'text-white/80 hover:bg-earth-dark'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  )
}
