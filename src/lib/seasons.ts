/**
 * Imperial Home — seasonal calendar.
 * Every moment of the year has a theme: an event (Christmas, New Year, Valentine's Day…)
 * or, between events, the season itself. Dates are read in the visitor's local time.
 */

export const EVENT_IDS = ['christmas', 'newyear', 'valentine', 'womensday', 'easter', 'nationalday', 'summer'] as const
export const SEASON_IDS = ['winter', 'spring', 'autumn'] as const

export type EventId = (typeof EVENT_IDS)[number]
export type SeasonId = EventId | (typeof SEASON_IDS)[number]

export type Particle = 'snow' | 'confetti' | 'hearts' | 'petals' | 'leaves' | 'motes' | 'flags'

export type Season = {
  id: SeasonId
  /** Events take over the home hero with their own headline; plain seasons only tint the site. */
  event: boolean
  particle: Particle
  /** Gold sparks mixed into the main particles. */
  sparks: boolean
}

const SEASONS: Record<SeasonId, Season> = {
  christmas: { id: 'christmas', event: true, particle: 'snow', sparks: true },
  newyear: { id: 'newyear', event: true, particle: 'confetti', sparks: true },
  valentine: { id: 'valentine', event: true, particle: 'hearts', sparks: false },
  womensday: { id: 'womensday', event: true, particle: 'petals', sparks: false },
  easter: { id: 'easter', event: true, particle: 'petals', sparks: true },
  nationalday: { id: 'nationalday', event: true, particle: 'flags', sparks: false },
  summer: { id: 'summer', event: true, particle: 'motes', sparks: false },
  winter: { id: 'winter', event: false, particle: 'snow', sparks: false },
  spring: { id: 'spring', event: false, particle: 'petals', sparks: false },
  autumn: { id: 'autumn', event: false, particle: 'leaves', sparks: false },
}

export const PREVIEW_KEY = 'ih-season-preview'
export const ENABLED_KEY = 'ih-season'
/** Last choice of the super administrator, kept so the opening screen knows it before the network answers. */
export const ADMIN_KEY = 'ih-season-admin'

/** 'auto' follows the calendar, 'off' turns themes off for everyone, an id forces that theme. */
export type AdminMode = 'auto' | 'off' | SeasonId

export const ALL_SEASON_IDS: SeasonId[] = [...EVENT_IDS, ...SEASON_IDS]

/** When each theme normally runs, for the admin list (day/month). */
export const SEASON_WINDOWS: Record<SeasonId, string> = {
  christmas: '01/12 – 30/12',
  newyear: '31/12 – 07/01',
  valentine: '07/02 – 14/02',
  womensday: '01/03 – 08/03',
  easter: 'Pâques −6 j → +1 j',
  nationalday: '14/05 – 20/05',
  summer: '01/07 – 31/08',
  winter: '08/01 – 19/03',
  spring: '20/03 – 30/06',
  autumn: '01/09 – 30/11',
}

export function readAdminMode(value: unknown): AdminMode {
  if (value === 'off' || value === 'auto') return value
  return typeof value === 'string' && seasonById(value) ? (value as SeasonId) : 'auto'
}

/** The theme to show: a preview link first, then the super administrator's choice, then the calendar. */
export function resolveSeason(date: Date, admin: AdminMode, preview: Season | null): Season | null {
  if (preview) return preview
  if (admin === 'off') return null
  if (admin !== 'auto') return SEASONS[admin]
  return seasonFor(date)
}

/** Easter Sunday (Gregorian, anonymous algorithm). Month is 0-based. */
export function easterSunday(year: number): Date {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month - 1, day)
}

const dayStamp = (date: Date) => date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
const md = (month: number, day: number) => month * 100 + day

/** The theme for a given day. */
export function seasonFor(date: Date): Season {
  const y = date.getFullYear()
  const today = md(date.getMonth() + 1, date.getDate())
  const between = (from: number, to: number) => today >= from && today <= to

  if (between(md(12, 1), md(12, 30))) return SEASONS.christmas
  if (today === md(12, 31) || between(md(1, 1), md(1, 7))) return SEASONS.newyear

  const easter = easterSunday(y)
  const start = new Date(easter)
  start.setDate(easter.getDate() - 6)
  const end = new Date(easter)
  end.setDate(easter.getDate() + 1)
  const stamp = dayStamp(date)
  if (stamp >= dayStamp(start) && stamp <= dayStamp(end)) return SEASONS.easter

  if (between(md(2, 7), md(2, 14))) return SEASONS.valentine
  if (between(md(3, 1), md(3, 8))) return SEASONS.womensday
  if (between(md(5, 14), md(5, 20))) return SEASONS.nationalday
  if (between(md(7, 1), md(8, 31))) return SEASONS.summer

  if (between(md(1, 8), md(3, 19))) return SEASONS.winter
  if (between(md(3, 20), md(6, 30))) return SEASONS.spring
  return SEASONS.autumn
}

export function seasonById(id: string | null | undefined): Season | null {
  return id && id in SEASONS ? SEASONS[id as SeasonId] : null
}

/**
 * `?season=christmas` previews a theme for the rest of the browser session; `?season=auto` clears it.
 * Lets the team check every event before its date.
 */
export function readPreview(): Season | null {
  if (typeof window === 'undefined') return null
  try {
    const asked = new URLSearchParams(window.location.search).get('season')
    if (asked === 'auto') sessionStorage.removeItem(PREVIEW_KEY)
    else if (seasonById(asked)) sessionStorage.setItem(PREVIEW_KEY, asked as string)
    return seasonById(sessionStorage.getItem(PREVIEW_KEY))
  } catch {
    return null
  }
}
