export default function BreakingTicker({ articles = [] }) {
  if (!articles.length) return null

  const items = articles.slice(0, 10)

  return (
    <div className="bg-earth-dark text-white text-xs overflow-hidden flex items-center">
      <div className="shrink-0 bg-waycup-orange px-3 py-2 font-bold uppercase tracking-wider text-white z-10">
        Latest
      </div>
      <div className="flex-1 overflow-hidden relative">
        <div className="ticker-track py-2">
          {[...items, ...items].map((a, i) => (
            <span key={i} className="inline-flex items-center gap-2 mr-8">
              <span className="text-earth-light font-semibold">{a.source_name}</span>
              <a
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-earth-light transition-colors"
              >
                {a.title}
              </a>
              <span className="text-earth-mid">•</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
