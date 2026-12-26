import { useEffect, useRef } from 'react'
import { ArrowUpRight, Briefcase, MapPin } from 'lucide-react'
import type { ExperienceItem } from '../types/portfolio'
import { Reveal } from './Reveal'
import { CardReveal } from './CardReveal'
import { SpotlightCard } from './SpotlightCard'
import { ScrambleText } from './ScrambleText'

interface ExperienceProps {
  items: ExperienceItem[]
}

export function Experience({ items }: ExperienceProps) {
  const timelineRef = useRef<HTMLDivElement>(null)
  const beamRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      if (beamRef.current) beamRef.current.style.transform = 'scaleY(1)'
      return
    }

    let raf = 0
    const update = () => {
      const el = timelineRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const triggerLine = window.innerHeight * 0.68
      const progress = Math.min(1, Math.max(0, (triggerLine - rect.top) / Math.max(1, rect.height)))

      if (beamRef.current) {
        beamRef.current.style.transform = `scaleY(${progress.toFixed(4)})`
      }
      nodeRefs.current.forEach((node, idx) => {
        if (!node) return
        const threshold = items.length > 1 ? idx / items.length : 0
        node.classList.toggle('is-lit', progress >= threshold + 0.04)
      })
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [items.length])

  return (
    <section
      id="experience"
      className="relative overflow-x-clip border-t border-white/[0.06] py-20 sm:py-24"
    >
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <span aria-hidden="true" className="section-watermark hidden sm:block">
          03
        </span>

        <Reveal variant="blur">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#e5e0dc]">
            03 / Education & Growth
          </p>
          <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#f5f2f0] sm:text-4xl">
            <ScrambleText text="Education & Journey" />
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#a19b96] sm:text-base">
            My academic foundation, independent learning and the projects helping me grow as an engineer.
          </p>
        </Reveal>

        <div ref={timelineRef} className="relative mt-12">
          {/* Base dim spine */}
          <div className="pointer-events-none absolute top-2 bottom-2 left-[15px] w-px bg-white/[0.08] sm:left-[195px]" />

          {/* Scroll-drawn glowing burgundy-beige beam (direct DOM scaleY, zero re-renders) */}
          <div
            ref={beamRef}
            style={{ transform: 'scaleY(0)' }}
            className="pointer-events-none absolute top-2 bottom-2 left-[14.5px] w-[2px] origin-top rounded-full bg-gradient-to-b from-[#b93126] via-[#c83c2e] to-[#e5e0dc] sm:left-[194.5px]"
          />

          <div className="space-y-8">
            {items.map((item, index) => (
              <Reveal key={item.id} delay={index * 70} variant="blur">
                <div className="relative grid grid-cols-1 gap-4 pl-10 sm:grid-cols-[172px_1fr] sm:gap-12 sm:pl-0">
                  <span
                    ref={(el) => {
                      nodeRefs.current[index] = el
                    }}
                    className="timeline-node absolute top-2 left-[10px] h-3 w-3 rounded-full border-2 border-[#111010] bg-[#382826] transition-colors duration-300 [&.is-lit]:bg-[#e5e0dc] [&.is-lit]:shadow-[0_0_12px_rgba(226, 232, 240,0.85)] sm:left-[189.5px]"
                  />

                  <div className="sm:pt-0.5 sm:text-right">
                    <p className="font-mono text-xs font-medium text-[#c7c1bc]">{item.period}</p>
                    <p className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-[#7a746f] sm:justify-end">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span>{item.location}</span>
                    </p>
                  </div>

                  <CardReveal delay={index * 110} variant="slide-right">
                    <SpotlightCard className="rounded-2xl border p-5 sm:p-6">
                    <span className="exp-edge" aria-hidden="true" />
                    <article>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-semibold tracking-tight text-[#f5f2f0]">
                            {item.role}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#a19b96]">
                            {item.companyUrl ? (
                              <a
                                href={item.companyUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-[#e5e0dc] transition-colors hover:text-[#ece8e4]"
                              >
                                <Briefcase className="h-3.5 w-3.5" />
                                {item.company}
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-medium text-[#e5e0dc]">
                                <Briefcase className="h-3.5 w-3.5" />
                                {item.company}
                              </span>
                            )}
                            <span className="text-[#57524e]">·</span>
                            <span className="font-mono text-xs text-[#7a746f]">{item.type}</span>
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#a19b96]">{item.summary}</p>

                      <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#c7c1bc]">
                        {item.achievements.map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5e0dc]" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-4">
                        {item.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-[#a19b96]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </article>
                  </SpotlightCard>
                  </CardReveal>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
