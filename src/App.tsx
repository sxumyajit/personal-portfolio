import { useCallback, useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { portfolio } from './data/portfolio'
import type { ProjectItem } from './types/portfolio'
import { IntroOverlay } from './components/IntroOverlay'
import { ScrollProgress } from './components/ScrollProgress'
import { CustomCursor } from './components/CustomCursor'
import { ClothBackground } from './components/ClothBackground'
import { BackToTop } from './components/BackToTop'
import { TechMarquee } from './components/TechMarquee'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'
import { Experience } from './components/Experience'
import { GitHubContributions } from './components/GitHubContributions'
import { ContactFooter } from './components/ContactFooter'
import { ProjectModal } from './components/ProjectModal'

export default function App() {
  const [showIntro, setShowIntro] = useState(true)
  const [introExiting, setIntroExiting] = useState(false)
  const [introRunId, setIntroRunId] = useState(0)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    document.title = `${portfolio.profile.name} — ${portfolio.profile.role}`
  }, [])

  const handleIntroExitStart = useCallback(() => {
    setIntroExiting(true)
  }, [])

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false)
    setIntroExiting(false)
  }, [])

  const handleReplayIntro = useCallback(() => {
    setIntroExiting(false)
    setIntroRunId((n) => n + 1)
    setShowIntro(true)
  }, [])

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(portfolio.profile.socials.email)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = portfolio.profile.socials.email
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2200)
  }, [])

  return (
    <div className="relative min-h-screen bg-[#111010] text-[#f5f2f0]">
      {/* Opening intro curtain */}
      {showIntro && (
        <IntroOverlay
          key={introRunId}
          profile={portfolio.profile}
          onExitStart={handleIntroExitStart}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Scroll progress beam + right-edge chapter rail */}
      {!showIntro && <ScrollProgress />}

      {/* Custom magnetic cursor */}
      <CustomCursor />

      {/* Zero-blur ambient glow & interactive silk cloth mesh background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="ambient-bg absolute inset-0" />
      </div>
      <ClothBackground />

      <div
        className={`relative z-10 app-entrance ${
          showIntro && !introExiting ? 'app-entrance-hidden' : 'app-entrance-ready'
        }`}
      >
        <Navbar profile={portfolio.profile} onCopyEmail={handleCopyEmail} copied={copied} />

        <main>
          <Hero
            profile={portfolio.profile}
            onCopyEmail={handleCopyEmail}
            copied={copied}
            ready={!showIntro || introExiting}
          />
          <TechMarquee />
          <Projects projects={portfolio.projects} onSelectProject={setSelectedProject} />
          <Skills groups={portfolio.skillGroups} />
          <Experience items={portfolio.experience} />
          <GitHubContributions config={portfolio.github} />
        </main>

        <ContactFooter
          profile={portfolio.profile}
          onCopyEmail={handleCopyEmail}
          copied={copied}
          onReplayIntro={handleReplayIntro}
        />
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      {!showIntro && <BackToTop />}

      {/* Transient clipboard toast */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transition-all duration-300 ${
          copied ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#e5e0dc]/35 bg-[#171414]/95 px-4 py-2 font-mono text-xs text-[#ece8e4] shadow-2xl">
          <Check className="h-3.5 w-3.5 text-[#e5e0dc]" />
          <span>Copied {portfolio.profile.socials.email}</span>
        </div>
      </div>
    </div>
  )
}
