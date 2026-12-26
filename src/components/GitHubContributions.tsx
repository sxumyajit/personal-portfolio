import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight, Flame, GitFork, Github, Star } from 'lucide-react'
import type { GitHubConfig, PinnedRepo } from '../types/portfolio'
import {
  buildWeeksGrid,
  computeContributionStats,
  countToLevel,
  formatReadableDate,
  generateSeedContributions,
  type ContributionDay,
} from '../utils/github'
import { Reveal } from './Reveal'
import { CardReveal } from './CardReveal'
import { SpotlightCard } from './SpotlightCard'
import { AnimatedCounter } from './AnimatedCounter'
import { ScrambleText } from './ScrambleText'

interface GitHubContributionsProps {
  config: GitHubConfig
}

const LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-white/[0.045] border-white/[0.04]',
  1: 'bg-[#431512] border-[#5f1d18]/60',
  2: 'bg-[#7d241c] border-[#a63125]/55',
  3: 'bg-[#c43f2f] border-[#dd5c47]/55',
  4: 'bg-[#f5f2f0] border-[#ffffff]/75',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function GitHubContributions({ config }: GitHubContributionsProps) {
  const [selectedYear, setSelectedYear] = useState<number>(config.years[0] ?? 2026)
  const [liveDays, setLiveDays] = useState<ContributionDay[] | null>(null)
  const [liveRepos, setLiveRepos] = useState<PinnedRepo[] | null>(null)
  const [usingLiveData, setUsingLiveData] = useState(false)

  // Zero-rerender tooltip refs (eliminates full component re-render on every square hover!)
  const heatmapCardRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const tooltipCountRef = useRef<HTMLSpanElement>(null)
  const tooltipDateRef = useRef<HTMLSpanElement>(null)
  const cardRectRef = useRef<DOMRect | null>(null)
  const lastCellRef = useRef<HTMLElement | null>(null)

  const handleGridEnter = useCallback(() => {
    cardRectRef.current = heatmapCardRef.current?.getBoundingClientRect() ?? null
  }, [])

  const handleGridMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null
    const cell = target?.closest('[data-date]') as HTMLElement | null
    const tip = tooltipRef.current
    if (!tip) return

    if (!cell) {
      if (lastCellRef.current) {
        lastCellRef.current = null
        tip.style.opacity = '0'
      }
      return
    }

    if (cell === lastCellRef.current) return
    lastCellRef.current = cell

    const date = cell.dataset.date ?? ''
    const count = Number(cell.dataset.count ?? '0')
    const cardRect = cardRectRef.current ?? heatmapCardRef.current?.getBoundingClientRect()
    if (!cardRect) return

    const cellRect = cell.getBoundingClientRect()
    const x = cellRect.left - cardRect.left + cellRect.width * 0.5
    const y = cellRect.top - cardRect.top - 8

    if (tooltipCountRef.current) {
      tooltipCountRef.current.textContent = `${count} ${count === 1 ? 'commit' : 'commits'}`
    }
    if (tooltipDateRef.current) {
      tooltipDateRef.current.textContent = ` · ${formatReadableDate(date)}`
    }

    tip.style.transform = `translate3d(${x.toFixed(0)}px, ${y.toFixed(0)}px, 0) translate(-50%, -100%)`
    tip.style.opacity = '1'
  }, [])

  const handleGridLeave = useCallback(() => {
    lastCellRef.current = null
    cardRectRef.current = null
    if (tooltipRef.current) {
      tooltipRef.current.style.opacity = '0'
    }
  }, [])

  const seededDays = useMemo(
    () =>
      generateSeedContributions(
        selectedYear,
        config.yearlyTargets[selectedYear] ?? 0,
      ),
    [config.yearlyTargets, selectedYear],
  )

  useEffect(() => {
    if (!config.enableLiveFetch || !config.username) {
      setLiveDays(null)
      setUsingLiveData(false)
      return
    }

    const controller = new AbortController()
    const fetchYear = async () => {
      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(
            config.username,
          )}?y=${selectedYear}`,
          { signal: controller.signal },
        )
        if (!res.ok) throw new Error('Contributions fetch failed')
        const data = (await res.json()) as {
          contributions?: { date: string; count: number; level?: number }[]
        }
        if (data.contributions && data.contributions.length > 0) {
          setLiveDays(
            data.contributions.map((d) => ({
              date: d.date,
              count: d.count,
              level: countToLevel(d.count),
            })),
          )
          setUsingLiveData(true)
        }
      } catch {
        setLiveDays(null)
        setUsingLiveData(false)
      }
    }

    fetchYear()
    return () => controller.abort()
  }, [config.enableLiveFetch, config.username, selectedYear])

  useEffect(() => {
    if (!config.enableLiveFetch || !config.username) {
      setLiveRepos(null)
      return
    }

    const controller = new AbortController()
    const fetchRepos = async () => {
      try {
        const res = await fetch(
          `https://api.github.com/users/${encodeURIComponent(
            config.username,
          )}/repos?sort=updated&per_page=8`,
          { signal: controller.signal },
        )
        if (!res.ok) return
        const data = (await res.json()) as {
          name: string
          description: string | null
          language: string | null
          stargazers_count: number
          forks_count: number
          html_url: string
          fork: boolean
        }[]
        const nonForks = data
          .filter((r) => !r.fork)
          .sort((a, b) => b.stargazers_count - a.stargazers_count)
          .slice(0, 4)
        if (nonForks.length > 0) {
          setLiveRepos(
            nonForks.map((r) => ({
              name: r.name,
              description: r.description ?? 'Public repository on GitHub.',
              language: r.language ?? 'Code',
              languageColor: '#d95340',
              stars: r.stargazers_count,
              forks: r.forks_count,
              url: r.html_url,
            })),
          )
        }
      } catch {
        setLiveRepos(null)
      }
    }

    fetchRepos()
    return () => controller.abort()
  }, [config.enableLiveFetch, config.username])

  const activeDays = liveDays ?? seededDays
  const weeks = useMemo(() => buildWeeksGrid(activeDays), [activeDays])
  const stats = useMemo(() => computeContributionStats(activeDays), [activeDays])
  const repos = liveRepos ?? config.pinnedRepos

  const monthLabels = useMemo(() => {
    const labels: { weekIndex: number; label: string }[] = []
    let lastMonth = -1
    weeks.forEach((week, weekIndex) => {
      const firstValid = week.find((d): d is ContributionDay => d !== null)
      if (!firstValid) return
      const month = new Date(`${firstValid.date}T00:00:00Z`).getUTCMonth()
      if (month !== lastMonth) {
        if (labels.length === 0 || weekIndex - labels[labels.length - 1].weekIndex >= 3) {
          labels.push({ weekIndex, label: MONTHS[month] })
        }
        lastMonth = month
      }
    })
    return labels
  }, [weeks])

  return (
    <section
      id="github"
      className="relative overflow-x-clip border-t border-white/[0.06] py-20 sm:py-24"
    >
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <span aria-hidden="true" className="section-watermark hidden sm:block">
          04
        </span>

        <Reveal variant="blur">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#e5e0dc]">
                04 / Open Source Activity
              </p>
              <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#f5f2f0] sm:text-4xl">
                <ScrambleText text="GitHub Contributions" />
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#a19b96] sm:text-base">
                Consistent shipping across product work and open-source repositories.{' '}
                <a
                  href={config.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-[#e5e0dc] underline decoration-red-900/30 underline-offset-4 transition-colors hover:text-[#ece8e4]"
                >
                  @{config.username}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div
                role="tablist"
                aria-label="Select contribution year"
                className="flex items-center gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1"
              >
                {config.years.map((year) => {
                  const active = year === selectedYear
                  return (
                    <button
                      key={year}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setSelectedYear(year)}
                      className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-all cursor-pointer ${
                        active
                          ? 'bg-red-900/15 text-[#e5e0dc] border border-[#e5e0dc]/30'
                          : 'border border-transparent text-[#a19b96] hover:text-[#e5e0dc]'
                      }`}
                    >
                      {year}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Stats row */}
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <CardReveal delay={0} variant="pop">
            <SpotlightCard corners={false} className="rounded-2xl border p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#7a746f]">
                Contributions ({selectedYear})
              </p>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#f5f2f0]">
                <AnimatedCounter key={`total-${selectedYear}-${stats.total}`} value={stats.total} />
              </p>
            </SpotlightCard>
          </CardReveal>
          <CardReveal delay={75} variant="pop">
            <SpotlightCard corners={false} className="rounded-2xl border p-4 sm:p-5">
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#7a746f]">
                <Flame className="h-3.5 w-3.5 text-[#e5e0dc]" />
                Current Streak
              </p>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#f5f2f0]">
                <AnimatedCounter
                  key={`cur-${selectedYear}-${stats.currentStreak}`}
                  value={stats.currentStreak}
                />{' '}
                <span className="text-sm font-normal text-[#7a746f]">days</span>
              </p>
            </SpotlightCard>
          </CardReveal>
          <CardReveal delay={150} variant="pop">
            <SpotlightCard corners={false} className="rounded-2xl border p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#7a746f]">
                Longest Streak
              </p>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#f5f2f0]">
                <AnimatedCounter
                  key={`lng-${selectedYear}-${stats.longestStreak}`}
                  value={stats.longestStreak}
                />{' '}
                <span className="text-sm font-normal text-[#7a746f]">days</span>
              </p>
            </SpotlightCard>
          </CardReveal>
          <CardReveal delay={225} variant="pop">
            <SpotlightCard corners={false} className="rounded-2xl border p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#7a746f]">
                Peak Day ({stats.mostActiveDay}s)
              </p>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#f5f2f0]">
                <AnimatedCounter
                  key={`best-${selectedYear}-${stats.bestDayCount}`}
                  value={stats.bestDayCount}
                />{' '}
                <span className="text-sm font-normal text-[#7a746f]">commits</span>
              </p>
            </SpotlightCard>
          </CardReveal>
        </div>

        {/* Heatmap card */}
        <CardReveal delay={110} variant="rise">
          <div ref={heatmapCardRef} className="spotlight-card relative mt-5 rounded-2xl border p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#a19b96]">
                <Github className="h-4 w-4 text-[#e5e0dc]" />
                <span>
                  <span className="font-medium text-[#e5e0dc]">{stats.total.toLocaleString()}</span>{' '}
                  contributions in {selectedYear}
                </span>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-[#7a746f]">
                  {usingLiveData ? 'Live GitHub' : 'Sample data'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#7a746f]">
                <span>Less</span>
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={lvl}
                    className={`h-2.5 w-2.5 rounded-[3px] border ${LEVEL_COLORS[lvl]}`}
                  />
                ))}
                <span>More</span>
              </div>
            </div>

            <div className="overflow-x-auto pb-2">
              <div className="inline-block min-w-max">
                {/* Month labels */}
                <div className="relative mb-2 ml-8 h-4">
                  {monthLabels.map((m) => (
                    <span
                      key={`${m.label}-${m.weekIndex}`}
                      className="absolute font-mono text-[10px] text-[#7a746f]"
                      style={{ left: `${m.weekIndex * 15}px` }}
                    >
                      {m.label}
                    </span>
                  ))}
                </div>

                {/* Grid rows with weekday labels */}
                <div className="flex gap-2">
                  <div className="flex flex-col justify-between py-0.5 pr-1 font-mono text-[9px] text-[#57524e]">
                    <span>&nbsp;</span>
                    <span>Mon</span>
                    <span>&nbsp;</span>
                    <span>Wed</span>
                    <span>&nbsp;</span>
                    <span>Fri</span>
                    <span>&nbsp;</span>
                  </div>

                  <div
                    key={selectedYear}
                    onPointerEnter={handleGridEnter}
                    onPointerMove={handleGridMove}
                    onPointerLeave={handleGridLeave}
                    className="flex gap-[3px]"
                  >
                    {weeks.map((week, wIdx) => (
                      <div
                        key={wIdx}
                        style={{ animationDelay: `${Math.min(520, wIdx * 10)}ms` }}
                        className="heatmap-week-wave flex flex-col gap-[3px]"
                      >
                        {week.map((day, dIdx) => {
                          if (!day) {
                            return <div key={`empty-${wIdx}-${dIdx}`} className="h-3 w-3" />
                          }
                          return (
                            <div
                              key={day.date}
                              data-date={day.date}
                              data-count={day.count}
                              aria-label={`${day.count} contributions on ${formatReadableDate(day.date)}`}
                              className={`h-3 w-3 rounded-[3px] border hover:border-white/75 ${LEVEL_COLORS[day.level]}`}
                            />
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div
              ref={tooltipRef}
              role="tooltip"
              style={{ opacity: 0, transform: 'translate3d(0,0,0) translate(-50%, -100%)' }}
              className="pointer-events-none absolute top-0 left-0 z-20 whitespace-nowrap rounded-lg border border-white/15 bg-[#171414]/95 px-2.5 py-1.5 font-mono text-[11px] text-[#e5e0dc] shadow-xl transition-opacity duration-100"
            >
              <span ref={tooltipCountRef} className="font-semibold text-[#f5f2f0]" />
              <span ref={tooltipDateRef} className="text-[#a19b96]" />
            </div>

            {/* Languages bar */}
            <div className="mt-6 border-t border-white/[0.06] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#7a746f]">
                  Most Used Languages
                </span>
                {stats.bestDayDate && (
                  <span className="font-mono text-[11px] text-[#7a746f]">
                    Busiest day: {formatReadableDate(stats.bestDayDate)} ({stats.bestDayCount})
                  </span>
                )}
              </div>

              <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-white/[0.05]">
                {config.languages.map((lang) => (
                  <div
                    key={lang.name}
                    style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}
                    title={`${lang.name}: ${lang.percentage}%`}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                  />
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#a19b96]">
                {config.languages.map((lang) => (
                  <span key={lang.name} className="inline-flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: lang.color }}
                    />
                    <span className="text-[#e5e0dc]">{lang.name}</span>
                    <span className="font-mono text-[11px] text-[#7a746f]">{lang.percentage}%</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </CardReveal>

        {/* Pinned repos */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {repos.map((repo, index) => (
            <CardReveal
              key={repo.name}
              delay={(index % 2) * 100 + Math.floor(index / 2) * 80}
              variant={index % 2 === 0 ? 'tilt-left' : 'tilt-right'}
              className="h-full"
            >
              <SpotlightCard
                tilt
                spotlightColor={`${repo.languageColor}30`}
                className="group h-full rounded-2xl border"
              >
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-full flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-mono text-sm font-medium text-[#f5f2f0] transition-colors group-hover:text-[#e5e0dc]">
                        <Github className="h-4 w-4 text-[#7a746f] transition-colors group-hover:text-[#e5e0dc]" />
                        {repo.name}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[#57524e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#e5e0dc]" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#a19b96]">{repo.description}</p>
                  </div>

                  <div className="mt-4 flex items-center gap-4 font-mono text-[11px] text-[#7a746f]">
                    <span className="inline-flex items-center gap-1.5 text-[#a19b96]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: repo.languageColor }}
                      />
                      {repo.language}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5" />
                      {repo.stars.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3.5 w-3.5" />
                      {repo.forks.toLocaleString()}
                    </span>
                  </div>
                </a>
              </SpotlightCard>
            </CardReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
