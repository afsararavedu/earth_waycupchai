import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { RefreshCw, AlertCircle, Loader2 } from 'lucide-react'
import { getArticles, getFeatured, getStats } from '../api/client'
import FeaturedArticle from '../components/FeaturedArticle'
import ArticleCard from '../components/ArticleCard'
import SourceFilter from '../components/SourceFilter'
import AdBanner from '../components/AdBanner'
import BreakingTicker from '../components/BreakingTicker'

const FOCUS_AREAS = [
  { key: 'soil',          label: 'Soil Science',    icon: '🌍', desc: 'Land health, erosion, carbon sequestration', color: 'from-amber-700 to-amber-900' },
  { key: 'water',         label: 'Water',           icon: '💧', desc: 'Irrigation, groundwater, basin management',  color: 'from-cyan-600 to-cyan-800' },
  { key: 'climate',       label: 'Climate',         icon: '🌡️', desc: 'Earth observation, atmospheric research',    color: 'from-indigo-600 to-indigo-800' },
  { key: 'agriculture',   label: 'Agriculture',     icon: '🌾', desc: 'Sustainable farming, crop science',         color: 'from-green-600 to-green-800' },
  { key: 'biodiversity',  label: 'Biodiversity',    icon: '🦋', desc: 'Ecosystems, conservation, wildlife',        color: 'from-emerald-600 to-emerald-800' },
  { key: 'food_security', label: 'Food Security',   icon: '🥗', desc: 'Nutrition, hunger, sustainable food systems', color: 'from-orange-600 to-orange-800' },
]

export default function HomePage({ activeCategory, activeSource, searchQuery, onCategory }) {
  const [page, setPage] = useState(0)
  const LIMIT = 12

  const { data: featured, isLoading: featuredLoading } = useQuery({
    queryKey: ['featured'],
    queryFn: getFeatured,
  })

  const { data: stats = {} } = useQuery({
    queryKey: ['stats'],
    queryFn: getStats,
  })

  const { data: articles = [], isLoading, isError } = useQuery({
    queryKey: ['articles', activeCategory, activeSource, searchQuery, page],
    queryFn: () => getArticles({
      category: activeCategory !== 'all' ? activeCategory : undefined,
      source:   activeSource !== 'all' ? activeSource : undefined,
      q:        searchQuery || undefined,
      limit:    LIMIT,
      offset:   page * LIMIT,
    }),
  })

  // Ticker: latest 10 articles
  const { data: tickerArticles = [] } = useQuery({
    queryKey: ['ticker'],
    queryFn: () => getArticles({ limit: 10 }),
    staleTime: 1000 * 60 * 10,
  })

  const bySource = stats?.by_source ?? {}

  return (
    <>
      {/* Breaking ticker */}
      <BreakingTicker articles={tickerArticles} />

      {/* Hero */}
      <section className="bg-gradient-to-br from-earth-dark via-earth-mid to-earth-light/80 text-white py-14 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-earth-light text-sm font-semibold uppercase tracking-widest mb-3">Environmental Research Portal</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight mb-4">
            Understanding Our Planet,<br />
            <span className="text-earth-pale">One Study at a Time</span>
          </h1>
          <p className="text-earth-pale/90 text-lg max-w-2xl mx-auto mb-6">
            Curated research from FAO, CGIAR, IWMI, NASA EarthData and ISRIC — bringing science to everyone for a more sustainable world.
          </p>

          {/* Stats row */}
          {stats.total > 0 && (
            <div className="flex justify-center gap-8 mt-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-white">{stats.total}+</p>
                <p className="text-earth-light text-xs mt-1">Research Articles</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-white">5</p>
                <p className="text-earth-light text-xs mt-1">Trusted Sources</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-white">6</p>
                <p className="text-earth-light text-xs mt-1">Research Areas</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Focus areas */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="font-display text-xl font-bold text-earth-dark mb-4">Focus Areas</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {FOCUS_AREAS.map(area => (
            <button
              key={area.key}
              onClick={() => onCategory(area.key)}
              className={`rounded-xl p-4 text-left bg-gradient-to-br ${area.color} text-white transition-transform hover:scale-105 active:scale-100 shadow-sm`}
            >
              <span className="text-2xl block mb-2">{area.icon}</span>
              <p className="font-semibold text-sm leading-tight">{area.label}</p>
              <p className="text-white/70 text-xs mt-1 leading-snug line-clamp-2">{area.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 pb-12">
        {/* Featured article */}
        {!featuredLoading && featured && activeCategory === 'all' && !searchQuery && (
          <FeaturedArticle article={featured} />
        )}

        {/* Source filter + article grid */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main column */}
          <div className="flex-1 min-w-0">
            {/* Filters */}
            <div className="mb-5 flex flex-col gap-3">
              <SourceFilter
                active={activeSource}
                onChange={src => { setPage(0); /* handled in App */ window.dispatchEvent(new CustomEvent('source-change', { detail: src })) }}
                stats={bySource}
              />
              {searchQuery && (
                <p className="text-sm text-soil-mid">
                  Search results for <span className="font-semibold text-earth-dark">"{searchQuery}"</span>
                  {' '}— {articles.length} article{articles.length !== 1 ? 's' : ''} found
                </p>
              )}
            </div>

            {/* Articles grid */}
            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 size={32} className="animate-spin text-earth-mid" />
              </div>
            ) : isError ? (
              <div className="flex items-center gap-3 bg-red-50 text-red-700 rounded-xl px-5 py-4 text-sm">
                <AlertCircle size={18} />
                <span>Could not load articles. Is the backend running on port 8001?</span>
              </div>
            ) : articles.length === 0 ? (
              <div className="text-center py-16 text-soil-mid">
                <p className="text-4xl mb-3">🔍</p>
                <p className="font-semibold">No articles found</p>
                <p className="text-sm mt-1">Try a different filter or check back after the next feed refresh.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {articles.map((a, i) => (
                  <ArticleCard key={a.id} article={a} featured={i === 0 && page === 0 && !featured} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {articles.length === LIMIT && (
              <div className="flex justify-center gap-3 mt-8">
                <button
                  disabled={page === 0}
                  onClick={() => setPage(p => p - 1)}
                  className="px-5 py-2 text-sm font-medium rounded-lg border border-earth-mid text-earth-mid hover:bg-earth-mid hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  ← Previous
                </button>
                <span className="px-4 py-2 text-sm text-soil-mid">Page {page + 1}</span>
                <button
                  onClick={() => setPage(p => p + 1)}
                  className="px-5 py-2 text-sm font-medium rounded-lg bg-earth-mid text-white hover:bg-earth-dark transition-colors"
                >
                  Next →
                </button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:w-64 space-y-5 shrink-0">
            <AdBanner variant="sidebar" />

            {/* Source stats */}
            {Object.keys(bySource).length > 0 && (
              <div className="bg-white rounded-xl border border-soil-light/30 p-4">
                <p className="font-semibold text-earth-dark text-sm mb-3">Articles by Source</p>
                <div className="space-y-2">
                  {Object.values(bySource).map(s => (
                    <div key={s.name} className="flex items-center justify-between text-xs">
                      <span className="text-soil-dark flex items-center gap-1.5">
                        <span>{s.icon}</span> {s.name}
                      </span>
                      <span className="font-semibold text-earth-mid">{s.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Disclaimer */}
            <div className="bg-earth-cream rounded-xl border border-earth-tan p-4">
              <p className="text-xs font-semibold text-earth-dark mb-2">📋 Content Attribution</p>
              <p className="text-xs text-soil-mid leading-relaxed">
                All articles are sourced from publicly available RSS feeds. Full rights remain with original publishers. WayCup Earth provides summaries with links back to original content.
              </p>
            </div>
          </aside>
        </div>

        {/* Bottom ad banner */}
        <div className="mt-10">
          <AdBanner variant="horizontal" />
        </div>
      </div>
    </>
  )
}
