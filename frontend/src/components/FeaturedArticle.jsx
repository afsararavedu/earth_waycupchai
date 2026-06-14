import { formatDistanceToNow } from 'date-fns'
import { ExternalLink, Zap } from 'lucide-react'

const SOURCE_DOT = {
  FAO:              'bg-blue-500',
  CGIAR:            'bg-green-500',
  IWMI:             'bg-cyan-500',
  'NASA EarthData': 'bg-indigo-500',
  ISRIC:            'bg-amber-600',
}

export default function FeaturedArticle({ article }) {
  if (!article) return null

  const dot     = SOURCE_DOT[article.source_name] ?? 'bg-earth-mid'
  const timeAgo = article.published_at
    ? formatDistanceToNow(new Date(article.published_at), { addSuffix: true })
    : 'Recently'

  return (
    <div className="rounded-2xl overflow-hidden shadow-lg bg-white border border-soil-light/30 mb-8">
      <div className="md:flex">
        {/* Image / gradient side */}
        <div className="md:w-2/5 relative">
          {article.image_url ? (
            <img
              src={article.image_url}
              alt={article.title}
              className="w-full h-64 md:h-full object-cover"
              onError={e => { e.target.style.display = 'none' }}
            />
          ) : (
            <div className="w-full h-64 md:h-full bg-gradient-to-br from-earth-dark via-earth-mid to-earth-light flex items-center justify-center">
              <span className="text-7xl opacity-60">🌍</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/20 md:to-transparent" />
        </div>

        {/* Content */}
        <div className="md:w-3/5 p-6 md:p-8 flex flex-col justify-between">
          {/* Badge */}
          <div className="flex items-center gap-2 mb-4">
            <span className="flex items-center gap-1.5 bg-earth-cream text-earth-dark text-xs font-bold px-3 py-1 rounded-full border border-earth-tan">
              <Zap size={11} className="text-waycup-orange" />
              FEATURED RESEARCH
            </span>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-earth-mid">
              <span className={`w-2 h-2 rounded-full ${dot}`} />
              {article.source_name}
            </span>
          </div>

          <h2 className="font-display text-2xl md:text-3xl font-bold text-earth-dark leading-tight mb-4">
            {article.title}
          </h2>

          {article.summary && (
            <p className="text-soil-mid text-sm leading-relaxed mb-4 line-clamp-3">
              {article.summary}
            </p>
          )}

          {article.ai_insight && (
            <p className="text-sm text-earth-mid italic border-l-4 border-earth-light pl-3 mb-4">
              {article.ai_insight}
            </p>
          )}

          <div className="flex items-center justify-between flex-wrap gap-3">
            <span className="text-xs text-soil-light">{timeAgo}</span>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-earth-mid hover:bg-earth-dark text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
            >
              Read full article
              <ExternalLink size={14} />
            </a>
          </div>

          <p className="text-xs text-soil-light mt-3">
            Source: <span className="font-medium">{article.source_name}</span> — {article.source_domain}. All rights reserved to original publisher.
          </p>
        </div>
      </div>
    </div>
  )
}
