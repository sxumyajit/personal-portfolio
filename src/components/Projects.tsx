import { useMemo, useState } from 'react'
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react'
import type { ProjectCategory, ProjectItem } from '../types/portfolio'
import { ProjectPreview } from './ProjectPreview'
import { Reveal } from './Reveal'
import { CardReveal } from './CardReveal'
import { SpotlightCard } from './SpotlightCard'
import { ScrambleText } from './ScrambleText'

interface ProjectsProps {
  projects: ProjectItem[]
  onSelectProject: (project: ProjectItem) => void
}

const CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Full-Stack',
  'Systems',
  'Open Source',
  'AI / Tools',
]

export function Projects({ projects, onSelectProject }: ProjectsProps) {
  const [filter, setFilter] = useState<'All' | ProjectCategory>('All')

  const filtered = useMemo(() => {
    if (filter === 'All') return projects
    return projects.filter((p) => p.category === filter)
  }, [filter, projects])

  return (
    <section id="projects" className="relative overflow-x-clip py-20 sm:py-24">
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <span aria-hidden="true" className="section-watermark hidden sm:block">
          01
        </span>

        <Reveal variant="blur">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#e5e0dc]">
                01 / Selected Work
              </p>
              <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#f5f2f0] sm:text-4xl">
                <ScrambleText text="Projects & Case Studies" />
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#a19b96] sm:text-base">
                A collection of programming projects built while learning software development. Open a card to explore the ideas, concepts and implementation details.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-1.5"
            >
              {CATEGORIES.map((category) => {
                const active = filter === category
                return (
                  <button
                    key={category}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setFilter(category)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'border-[#e5e0dc]/40 bg-red-900/10 text-[#ece8e4] shadow-[0_0_16px_rgba(185, 49, 38,0.14)]'
                        : 'border-white/[0.07] bg-white/[0.02] text-[#a19b96] hover:border-white/15 hover:text-[#e5e0dc]'
                    }`}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, index) => (
            <CardReveal
              key={`${filter}-${project.id}`}
              delay={(index % 3) * 95 + Math.floor(index / 3) * 60}
              variant="rise"
              className="h-full"
            >
              <SpotlightCard
                tilt
                spotlightColor={`${project.accent}33`}
                className="group h-full rounded-2xl border"
              >
                <article className="flex h-full flex-col">
                  <button
                    type="button"
                    data-cursor="VIEW"
                    onClick={() => onSelectProject(project)}
                    className="relative w-full overflow-hidden text-left cursor-pointer focus-visible:outline-offset-[-2px]"
                    aria-label={`Open case study for ${project.title}`}
                  >
                    <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]">
                      <ProjectPreview kind={project.previewKind} accent={project.accent} />
                    </div>
                    <span className="absolute top-3 left-3 rounded-md border border-[#e5e0dc]/25 bg-[#111010]/80 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-[#e5e0dc]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#7a746f]">
                        {project.category} · {project.year}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-[#a19b96]">
                        {project.status}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="mt-2.5 flex items-start justify-between gap-2 text-left cursor-pointer"
                    >
                      <h3 className="text-lg font-semibold tracking-tight text-[#f5f2f0] transition-colors group-hover:text-[#e5e0dc]">
                        {project.title}
                      </h3>
                      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#7a746f] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#e5e0dc]" />
                    </button>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#a19b96]">
                      {project.tagline}
                    </p>

                    <p className="mt-3 font-mono text-[11px] text-[#e5e0dc]/85">
                      {project.metric}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-[#a19b96]"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.stack.length > 4 && (
                        <span className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] text-[#7a746f]">
                          +{project.stack.length - 4}
                        </span>
                      )}
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-white/[0.06] pt-4">
                      <button
                        type="button"
                        data-cursor="READ"
                        onClick={() => onSelectProject(project)}
                        className="group/btn inline-flex items-center gap-1.5 text-xs font-medium text-[#e5e0dc] transition-colors hover:text-[#f5f2f0] cursor-pointer"
                      >
                        <span className="relative">
                          Read case study
                          <span className="absolute bottom-[-2px] left-0 h-px w-full origin-left scale-x-0 bg-[#e5e0dc] transition-transform duration-300 group-hover/btn:scale-x-100" />
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                      </button>

                      <div className="flex items-center gap-3 text-[#7a746f]">
                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} source code on GitHub`}
                            className="transition-colors hover:text-[#e5e0dc]"
                          >
                            <Github className="h-4 w-4" />
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} live demo`}
                            className="transition-colors hover:text-[#e5e0dc]"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              </SpotlightCard>
            </CardReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
