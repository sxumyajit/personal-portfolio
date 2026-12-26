const ITEMS = [
  'TypeScript',
  'React 19',
  'Go',
  'Rust',
  'PostgreSQL',
  'ClickHouse',
  'Distributed Systems',
  'WebAssembly',
  'OpenTelemetry',
  'Docker',
  'Kubernetes',
  'Edge Runtimes',
  'CI/CD',
  'Sub-Second UI',
]

export function TechMarquee() {
  return (
    <div
      aria-label="Core technologies marquee"
      className="relative overflow-hidden border-y border-white/[0.06] bg-white/[0.015] py-4 select-none"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#111010] to-transparent sm:w-32" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#111010] to-transparent sm:w-32" />

      <div className="marquee-track flex w-max items-center gap-8 pr-8 hover:[animation-play-state:paused]">
        {[...ITEMS, ...ITEMS].map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex shrink-0 items-center gap-8">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#a19b96] transition-colors hover:text-[#e5e0dc] sm:text-[13px]">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#e5e0dc]/70" />
          </div>
        ))}
      </div>
    </div>
  )
}
