import { formatDistanceToNow } from 'date-fns'
import { ExternalLink, Calendar } from 'lucide-react'

const SOURCE_COLORS = {
  FAO:           'bg-blue-100 text-blue-800 border-blue-200',
  CGIAR:         'bg-green-100 text-green-800 border-green-200',
  IWMI:          'bg-cyan-100 text-cyan-800 border-cyan-200',
  'NASA EarthData': 'bg-indigo-100 text-indigo-800 border-indigo-200',
  ISRIC:         'bg-amber-100 text-amber-800 border-amber-200',
}

const CATEGORY_ICONS = {
  soil:          '🌍',
  water:         '💧',
  climate:       '🌡️',
  agriculture:   '🌾',
  biodiversity:  '🦋',
  food_security: '🥗',
}

export default function ArticleCard({ article, featured = false }) {
  const badgeClass = SOURCE_COLORS[article.source_name] ?? 'bg-gray-100 text-gray-700 border-gray-200'
  const catIcon    = CATEGORY_ICONS[article.category] ?? '🔬'
  const timeAgo    = article.published_at
    ? formatDistanceToNow(new Date(article.published_at), { addSuffix: true })
    : 'Recently'

  return (
    <div className={`article-card bg-white rounded-xl border border-soil-light/40 overflow-hidden fade-in ${featured ? 'shadow-md' : ''}`}>
      {/* Image */}
      {article.image_url ? (
        <div className={`overflow-hidden ${featured ? 'h-52' : 'h-36'}`}>
          <img
            src={article.image_url}
            alt={article.title}
            className="w-full h-full object-cover"
            onError={e => { e.target.parentElement.style.display = 'none' }}
          />
        </div>
      ) : (
        <div className={`${featured ? 'h-36' : 'h-24'} bg-gradient-to-br from-earth-mid/10 to-soil-light/20 flex items-center justify-center text-4xl`}>
          {catIcon}
        </div>
      )}

      <div className="p-4">
        {/* Source badge */}
        <div className="flex items-center gap-2 mb-2">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${badgeClass}`}>
            {article.source_name}
          </span>
          {article.category && (
            <span className="text-xs text-earth-mid font-medium">
              {article.category.replace('_', ' ')}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className={`font-display font-bold text-earth-dark leading-snug mb-2 ${featured ? 'text-lg' : 'text-sm'} line-clamp-2`}>
          {article.title}
        </h3>

        {/* Summary */}
        {article.summary && (
          <p className="text-xs text-soil-mid leading-relaxed line-clamp-3 mb-3">
            {article.summary}
          </p>
        )}

        {/* AI insight */}
        {article.ai_insight && (
          <p className="text-xs text-earth-mid italic bg-earth-cream rounded px-2 py-1 mb-3 border-l-2 border-earth-light">
            {article.ai_insight}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 mt-auto">
          <span className="flex items-center gap-1 text-xs text-soil-light">
            <Calendar size={11} />
            {timeAgo}
          </span>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-waycup-orange hover:text-waycup-maroon transition-colors"
          >
            Read at {article.source_domain ?? article.source_name}
            <ExternalLink size={11} />
          </a>
        </div>
      </div>
    </div>
  )
}
