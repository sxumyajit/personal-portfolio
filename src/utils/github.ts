export interface ContributionDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

export interface ContributionStats {
  total: number
  currentStreak: number
  longestStreak: number
  mostActiveDay: string
  bestDayCount: number
  bestDayDate: string
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function countToLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count === 0) return 0
  if (count <= 2) return 1
  if (count <= 5) return 2
  if (count <= 9) return 3
  return 4
}

export function generateSeedContributions(
  year: number,
  targetTotal: number,
): ContributionDay[] {
  const rng = mulberry32(year * 2654435761)
  const start = new Date(Date.UTC(year, 0, 1))
  const end = new Date(Date.UTC(year, 11, 31))
  const days: ContributionDay[] = []

  // Create realistic sprint waves so clusters look organic
  const sprintPeakA = Math.floor(rng() * 12) + 6
  const sprintPeakB = Math.floor(rng() * 12) + 26
  const sprintPeakC = Math.floor(rng() * 8) + 41

  let rawSum = 0
  const rawCounts: number[] = []

  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const dayOfWeek = d.getUTCDay()
    const dayIndex = Math.floor((d.getTime() - start.getTime()) / 86_400_000)
    const week = dayIndex / 7
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6

    const wave =
      1 +
      0.55 * Math.exp(-Math.pow((week - sprintPeakA) / 5.5, 2)) +
      0.65 * Math.exp(-Math.pow((week - sprintPeakB) / 4.8, 2)) +
      0.5 * Math.exp(-Math.pow((week - sprintPeakC) / 4.2, 2))

    const baseActiveProb = isWeekend ? 0.34 : 0.78
    const activeProb = Math.min(0.95, baseActiveProb * (0.75 + wave * 0.25))

    let count = 0
    if (rng() < activeProb) {
      const intensity = rng()
      if (intensity > 0.92) count = Math.floor((9 + rng() * 9) * wave)
      else if (intensity > 0.65) count = Math.floor((4 + rng() * 5) * wave)
      else count = Math.floor((1 + rng() * 3) * wave)
      if (isWeekend) count = Math.max(1, Math.round(count * 0.55))
    }

    // Small vacation lull
    if (week >= 18 && week <= 19 && rng() < 0.75) {
      count = 0
    }

    rawCounts.push(count)
    rawSum += count
    days.push({
      date: d.toISOString().slice(0, 10),
      count,
      level: 0,
    })
  }

  // Scale gently to match targetTotal from config
  const factor = rawSum > 0 ? targetTotal / rawSum : 1
  for (let i = 0; i < days.length; i++) {
    const scaled = Math.max(0, Math.round(rawCounts[i] * factor))
    days[i].count = scaled
    days[i].level = countToLevel(scaled)
  }

  return days
}

export function buildWeeksGrid(days: ContributionDay[]): (ContributionDay | null)[][] {
  if (days.length === 0) return []
  const firstDate = new Date(`${days[0].date}T00:00:00Z`)
  const leadingEmpty = firstDate.getUTCDay()
  const padded: (ContributionDay | null)[] = Array(leadingEmpty).fill(null).concat(days)
  const weeks: (ContributionDay | null)[][] = []
  for (let i = 0; i < padded.length; i += 7) {
    const week = padded.slice(i, i + 7)
    while (week.length < 7) week.push(null)
    weeks.push(week)
  }
  return weeks
}

export function computeContributionStats(days: ContributionDay[]): ContributionStats {
  let total = 0
  let longestStreak = 0
  let runningStreak = 0
  let bestDayCount = 0
  let bestDayDate = ''
  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0]

  for (const day of days) {
    total += day.count
    if (day.count > 0) {
      runningStreak += 1
      if (runningStreak > longestStreak) longestStreak = runningStreak
    } else {
      runningStreak = 0
    }
    if (day.count > bestDayCount) {
      bestDayCount = day.count
      bestDayDate = day.date
    }
    const wd = new Date(`${day.date}T00:00:00Z`).getUTCDay()
    weekdayTotals[wd] += day.count
  }

  // Current streak counting backwards from the end of the dataset
  let currentStreak = 0
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) {
      currentStreak += 1
    } else if (currentStreak > 0) {
      break
    } else if (days.length - 1 - i > 2) {
      break
    }
  }

  let bestWd = 0
  for (let i = 1; i < 7; i++) {
    if (weekdayTotals[i] > weekdayTotals[bestWd]) bestWd = i
  }

  return {
    total,
    currentStreak,
    longestStreak,
    mostActiveDay: WEEKDAYS[bestWd],
    bestDayCount,
    bestDayDate,
  }
}

export function formatReadableDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`)
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
