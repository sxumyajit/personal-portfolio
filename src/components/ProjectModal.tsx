import { useEffect } from 'react'
import { CheckCircle2, ExternalLink, Github, Layers, X } from 'lucide-react'
import type { ProjectItem } from '../types/portfolio'
import { ProjectPreview } from './ProjectPreview'

interface ProjectModalProps {
  project: ProjectItem | null
  onClose: () => void
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [project, onClose])

  if (!project) return null

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4  sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={onClose}
    >
      <div
        className="modal-panel relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#191515] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          className="absolute top-3.5 right-3.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-black/70 text-[#c7c1bc] backdrop-blur-md transition-colors hover:border-white/25 hover:text-[#f5f2f0] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="group">
          <ProjectPreview kind={project.previewKind} accent={project.accent} />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#7a746f]">
            <span>{project.category}</span>
            <span>·</span>
            <span>{project.year}</span>
            <span>·</span>
            <span className="text-[#e5e0dc]">{project.status}</span>
          </div>

          <h2
            id="case-study-title"
            className="mt-2 text-2xl font-semibold tracking-tight text-[#f5f2f0] sm:text-3xl"
          >
            {project.title}
          </h2>
          <p className="mt-1.5 text-sm text-[#a19b96] sm:text-base">{project.tagline}</p>

          <div className="mt-5 rounded-xl border border-red-900/20 bg-red-900/[0.06] px-4 py-3 font-mono text-xs text-[#e5e0dc]">
            Impact: {project.metric}
          </div>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-[#c7c1bc]">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#7a746f]">
                Overview
              </h3>
              <p className="mt-2">{project.overview}</p>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#7a746f]">
                The Problem
              </h3>
              <p className="mt-2 text-[#a19b96]">{project.problem}</p>
            </div>

            <div>
              <h3 className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#7a746f]">
                <Layers className="h-3.5 w-3.5 text-[#e5e0dc]" />
                Architecture Decisions
              </h3>
              <ul className="mt-2.5 space-y-2">
                {project.architecture.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[#c7c1bc]">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5e0dc]/80" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#7a746f]">
                Key Outcomes
              </h3>
              <ul className="mt-2.5 space-y-2">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[#c7c1bc]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#e5e0dc]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#7a746f]">
                Technologies
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-[#c7c1bc]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-5">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#e5e0dc] px-4 py-2 text-sm font-medium text-[#111010] transition-colors hover:bg-[#ece8e4]"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Live demo</span>
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#e5e0dc] transition-colors hover:border-white/20 hover:bg-[#ece8e4]/[0.08]"
              >
                <Github className="h-4 w-4" />
                <span>View source</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
