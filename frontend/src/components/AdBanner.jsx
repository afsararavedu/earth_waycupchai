export default function AdBanner({ variant = 'horizontal' }) {
  if (variant === 'sidebar') {
    return (
      <div className="rounded-xl overflow-hidden border border-waycup-orange/20 shadow-sm">
        <div className="bg-gradient-to-b from-waycup-maroon to-earth-dark p-4 text-center">
          <img src="/waycup-logo.jpg" alt="WayCup Chai" className="w-16 h-16 rounded-full mx-auto mb-3 border-2 border-waycup-orange object-cover" />
          <p className="text-white font-display font-bold text-lg leading-tight">WayCup Chai</p>
          <p className="text-waycup-light text-xs mt-1">Premium Indian Spiced Tea</p>
        </div>
        <div className="bg-waycup-orange p-3 text-center">
          <p className="text-white text-sm font-semibold">"Sip Smart, Live Green"</p>
          <p className="text-white/80 text-xs mt-1">Sustainably sourced. Earth-friendly.</p>
        </div>
        <div className="bg-earth-cream p-3 text-center">
          <p className="text-earth-dark text-xs">
            🌱 Supporting environmental awareness through every cup
          </p>
          <a
            href="https://waycupchai.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 text-xs font-bold text-waycup-orange hover:underline"
          >
            Visit waycupchai.com →
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl overflow-hidden border border-waycup-orange/20 shadow-sm bg-gradient-to-r from-waycup-maroon via-earth-dark to-earth-mid">
      <div className="px-6 py-5 flex items-center gap-6">
        <img src="/waycup-logo.jpg" alt="WayCup Chai" className="w-16 h-16 rounded-full border-2 border-waycup-orange object-cover shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-white font-display font-bold text-xl">WayCup Chai</p>
          <p className="text-waycup-light text-sm">"Sip Smart, Live Green" — Premium Indian spiced tea, sustainably sourced</p>
        </div>
        <div className="hidden md:block text-right shrink-0">
          <p className="text-white/70 text-xs mb-1">Proudly supporting</p>
          <p className="text-earth-light font-semibold text-sm">Environmental Awareness</p>
          <a
            href="https://waycupchai.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 text-xs bg-waycup-orange text-white px-3 py-1 rounded-full font-semibold hover:bg-waycup-light transition-colors"
          >
            Learn More
          </a>
        </div>
      </div>
    </div>
  )
}
