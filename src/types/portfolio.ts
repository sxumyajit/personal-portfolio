export type ProjectCategory = 'Full-Stack' | 'Systems' | 'Open Source' | 'AI / Tools'

export type ProjectPreviewKind = 'library' | 'slot' | 'banking'
export interface SocialLinks {
  github: string
  linkedin: string
  twitter?: string
  email: string
  website?: string
  resumeUrl?: string
}

export interface ProfileConfig {
  name: string
  monogram: string
  role: string
  headline: string
  summary: string
  about: string[]
  location: string
  timezone: string
  availability: {
    active: boolean
    label: string
  }
  currentFocus: string
  metrics: {
    label: string
    value: string
  }[]
  socials: SocialLinks
}

export interface ProjectItem {
  id: string
  title: string
  tagline: string
  category: ProjectCategory
  year: string
  featured?: boolean
  status: 'Production' | 'Open Source' | 'Active'
  metric: string
  stack: string[]
  liveUrl?: string
  repoUrl?: string
  previewKind: ProjectPreviewKind
  accent: string
  overview: string
  problem: string
  architecture: string[]
  highlights: string[]
}

export interface SkillGroup {
  title: string
  description: string
  items: {
    name: string
    level: 'Core' | 'Proficient' | 'Familiar'
    note?: string
  }[]
}

export interface ExperienceItem {
  id: string
  role: string
  company: string
  companyUrl?: string
  period: string
  location: string
  type: string
  summary: string
  achievements: string[]
  technologies: string[]
}

export interface LanguageStat {
  name: string
  percentage: number
  color: string
}

export interface PinnedRepo {
  name: string
  description: string
  language: string
  languageColor: string
  stars: number
  forks: number
  url: string
}

export interface GitHubConfig {
  username: string
  profileUrl: string
  /**
   * Set to true after replacing `username` with your real GitHub handle
   * to fetch live contributions and top repositories in the browser.
   * Falls back gracefully to realistic seeded data if offline or rate-limited.
   */
  enableLiveFetch: boolean
  years: number[]
  yearlyTargets: Record<number, number>
  languages: LanguageStat[]
  pinnedRepos: PinnedRepo[]
}

export interface PortfolioConfig {
  profile: ProfileConfig
  projects: ProjectItem[]
  skillGroups: SkillGroup[]
  experience: ExperienceItem[]
  github: GitHubConfig
}
