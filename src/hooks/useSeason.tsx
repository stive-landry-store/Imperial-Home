import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ENABLED_KEY, readPreview, seasonFor, type Season } from '../lib/seasons'

type SeasonState = {
  /** The theme showing now, or null when the visitor turned seasonal themes off. */
  season: Season | null
  /** Today's theme, whether or not it is showing. */
  current: Season
  enabled: boolean
  setEnabled: (enabled: boolean) => void
}

const SeasonContext = createContext<SeasonState | null>(null)

function readEnabled() {
  try {
    return localStorage.getItem(ENABLED_KEY) !== 'off'
  } catch {
    return true
  }
}

const today = () => readPreview() ?? seasonFor(new Date())

export function SeasonProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState(readEnabled)
  const [current, setCurrent] = useState(today)
  const season = enabled ? current : null

  // The app stays open for days on phones: check the calendar again whenever it comes back.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible') return
      const next = today()
      setCurrent((was) => (was.id === next.id ? was : next))
    }
    document.addEventListener('visibilitychange', refresh)
    const timer = window.setInterval(refresh, 60 * 60_000)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      window.clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('ih-season-switching')
    if (season) root.dataset.season = season.id
    else delete root.dataset.season
    root.classList.toggle('ih-xmas', season?.id === 'christmas')
    const done = window.setTimeout(() => root.classList.remove('ih-season-switching'), 900)
    return () => window.clearTimeout(done)
  }, [season])

  const setEnabled = useCallback((next: boolean) => {
    try {
      localStorage.setItem(ENABLED_KEY, next ? 'on' : 'off')
    } catch {
      /* private mode: the choice lasts for this visit */
    }
    setEnabledState(next)
  }, [])

  const value = useMemo<SeasonState>(() => ({ season, current, enabled, setEnabled }), [season, current, enabled, setEnabled])
  return <SeasonContext.Provider value={value}>{children}</SeasonContext.Provider>
}

export function useSeason() {
  const ctx = useContext(SeasonContext)
  if (!ctx) throw new Error('useSeason must be used within SeasonProvider')
  return ctx
}
