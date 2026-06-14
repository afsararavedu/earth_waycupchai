const SOURCES = ['all', 'FAO', 'CGIAR', 'IWMI', 'NASA EarthData', 'ISRIC']

const ICONS = {
  FAO:            '🌾',
  CGIAR:          '🌱',
  IWMI:           '💧',
  'NASA EarthData': '🛸',
  ISRIC:          '🌍',
}

export default function SourceFilter({ active, onChange, stats = {} }) {
  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-xs font-semibold text-soil-mid uppercase tracking-wider mr-1">Source:</span>
      {SOURCES.map(src => {
        const count = src === 'all'
          ? Object.values(stats).reduce((s, v) => s + (v?.count ?? 0), 0)
          : (stats[src]?.count ?? 0)
        return (
          <button
            key={src}
            onClick={() => onChange(src)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
              active === src
                ? 'bg-earth-dark text-white border-earth-dark shadow-sm'
                : 'bg-white text-soil-dark border-soil-light hover:border-earth-mid hover:text-earth-mid'
            }`}
          >
            {ICONS[src] && <span>{ICONS[src]}</span>}
            {src === 'all' ? 'All Sources' : src}
            <span className={`text-xs rounded-full px-1.5 py-0.5 ${active === src ? 'bg-white/20' : 'bg-soil-sand'}`}>
              {count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
