import { Code2, Database, Server, Wrench } from 'lucide-react'
import type { SkillGroup } from '../types/portfolio'
import { Reveal } from './Reveal'
import { CardReveal } from './CardReveal'
import { SpotlightCard } from './SpotlightCard'
import { ScrambleText } from './ScrambleText'

interface SkillsProps {
  groups: SkillGroup[]
}

const ICONS = [Code2, Server, Database, Wrench]

const LEVEL_STYLES: Record<SkillGroup['items'][number]['level'], string> = {
  Core: 'bg-[#e5e0dc] shadow-[0_0_8px_rgba(185, 49, 38,0.6)]',
  Proficient: 'bg-[#a19b96]',
  Familiar: 'bg-zinc-500',
}

export function Skills({ groups }: SkillsProps) {
  return (
    <section
      id="skills"
      className="relative overflow-x-clip border-t border-white/[0.06] py-20 sm:py-24"
    >
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <span aria-hidden="true" className="section-watermark hidden sm:block">
          02
        </span>

        <Reveal variant="blur">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#e5e0dc]">
                02 / Technical Stack
              </p>
              <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#f5f2f0] sm:text-4xl">
                <ScrambleText text="Skills & Capabilities" />
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#a19b96] sm:text-base">
                Tools I reach for in production—organized by layer rather than arbitrary percentage
                bars.
              </p>
            </div>

            <div className="flex items-center gap-4 font-mono text-[11px] text-[#7a746f]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#e5e0dc]" />
                Core
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#a19b96]" />
                Proficient
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-zinc-500" />
                Familiar
              </span>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {groups.map((group, index) => {
            const Icon = ICONS[index % ICONS.length]
            return (
              <CardReveal
                key={group.title}
                delay={(index % 2) * 110 + Math.floor(index / 2) * 70}
                variant={index % 2 === 0 ? 'tilt-left' : 'tilt-right'}
                className="h-full"
              >
                <SpotlightCard className="group h-full rounded-2xl border p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight text-[#f5f2f0] transition-colors group-hover:text-[#e5e0dc]">
                        {group.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#a19b96]">{group.description}</p>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e5e0dc]/20 bg-[#b93126]/15 text-[#e5e0dc] transition-all duration-300 group-hover:rotate-6 group-hover:scale-105 group-hover:border-[#e5e0dc]/45 group-hover:bg-[#b93126]/30">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {group.items.map((skill) => (
                      <div
                        key={skill.name}
                        className="group/item flex items-center justify-between gap-2 rounded-xl border border-[#e5e0dc]/[0.08] bg-black/35 px-3.5 py-2.5 transition-all duration-200 hover:-translate-y-[2px] hover:border-[#e5e0dc]/30 hover:bg-[#b93126]/18"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full transition-transform duration-200 group-hover/item:scale-125 ${LEVEL_STYLES[skill.level]}`}
                            title={skill.level}
                          />
                          <span className="text-sm font-medium text-[#e5e0dc] transition-colors group-hover/item:text-[#f5f2f0]">
                            {skill.name}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-[#7a746f] transition-colors group-hover/item:text-[#e5e0dc]">
                          {skill.note ?? skill.level}
                        </span>
                      </div>
                    ))}
                  </div>
                </SpotlightCard>
              </CardReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
