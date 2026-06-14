import { Leaf, ExternalLink } from 'lucide-react'

const SOURCES = [
  { name: 'FAO', url: 'https://www.fao.org', full: 'Food & Agriculture Org (UN)' },
  { name: 'CGIAR', url: 'https://www.cgiar.org', full: 'CGIAR Research Program' },
  { name: 'IWMI', url: 'https://www.iwmi.org', full: 'Int\'l Water Mgmt Institute' },
  { name: 'NASA EarthData', url: 'https://www.earthdata.nasa.gov', full: 'NASA Earth Science' },
  { name: 'ISRIC', url: 'https://www.isric.org', full: 'World Soil Information' },
]

export default function Footer() {
  return (
    <footer className="bg-earth-dark text-earth-pale mt-12">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <img src="/waycup-logo.jpg" alt="WayCup Chai" className="w-10 h-10 rounded-full object-cover border border-earth-light" />
              <div>
                <p className="text-white font-display font-bold">WayCup Earth</p>
                <p className="text-earth-light text-xs">Environmental Research Portal</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed opacity-80">
              Bringing global environmental research to everyone. Powered by WayCup Chai — sip smart, live green.
            </p>
          </div>

          {/* Trusted Sources */}
          <div>
            <p className="text-white font-semibold mb-3 flex items-center gap-1.5">
              <Leaf size={14} className="text-earth-light" />
              Trusted Sources
            </p>
            <ul className="space-y-2">
              {SOURCES.map(s => (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm opacity-80 hover:opacity-100 hover:text-earth-light transition-opacity"
                  >
                    <ExternalLink size={11} />
                    <span className="font-medium">{s.name}</span>
                    <span className="text-xs opacity-60">— {s.full}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Mission */}
          <div>
            <p className="text-white font-semibold mb-3">Our Mission</p>
            <p className="text-sm opacity-80 leading-relaxed mb-3">
              We aggregate publicly available research and news from leading environmental organizations to spread awareness about soil health, water management, climate change, and food security.
            </p>
            <p className="text-xs opacity-60">
              All articles are credited to original publishers. WayCup Earth does not claim ownership of any research content. Links redirect to original sources.
            </p>
          </div>
        </div>

        <div className="border-t border-earth-mid/40 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs opacity-60">
          <p>© 2025 WayCup Earth. Aggregated content belongs to respective publishers.</p>
          <p>A WayCup Chai initiative • earth.waycupchai.com</p>
        </div>
      </div>
    </footer>
  )
}
