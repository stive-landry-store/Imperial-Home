import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { ADMIN_KEY, ENABLED_KEY, readAdminMode, readPreview, resolveSeason, type AdminMode, type Season } from '../lib/seasons'

type SeasonState = {
  /** The theme showing now, or null when themes are off (by the visitor or the super administrator). */
  season: Season | null
  /** The theme that would show if the visitor's switch were on (null when the super administrator turned themes off). */
  current: Season | null
  enabled: boolean
  setEnabled: (enabled: boolean) => void
  /** Super administrator's choice, shared by every visitor. */
  adminMode: AdminMode
  /** Saves a new site-wide choice (super administrator only; the database refuses anyone else). */
  saveAdminMode: (mode: AdminMode) => Promise<void>
}

const SeasonContext = createContext<SeasonState | null>(null)

function readStored(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* private mode: the value lasts for this visit */
  }
}

async function fetchAdminMode(): Promise<AdminMode | null> {
  try {
    const response = await fetch('/api/season', { cache: 'no-store' })
    if (!response.ok || !response.headers.get('content-type')?.includes('json')) return null
    const body = (await response.json()) as { mode?: unknown }
    return readAdminMode(body.mode)
  } catch {
    return null
  }
}

export function SeasonProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState(() => readStored(ENABLED_KEY) !== 'off')
  const [adminMode, setAdminMode] = useState<AdminMode>(() => readAdminMode(readStored(ADMIN_KEY)))
  const [day, setDay] = useState(() => new Date().toDateString())
  const [preview] = useState(readPreview)

  const current = useMemo(() => resolveSeason(new Date(day), adminMode, preview), [day, adminMode, preview])
  const season = enabled ? current : null

  // Ask the server for the super administrator's choice now, and again whenever the app comes back.
  useEffect(() => {
    let alive = true
    const refresh = () => {
      if (document.visibilityState !== 'visible') return
      setDay(new Date().toDateString())
      void fetchAdminMode().then((mode) => {
        if (!alive || !mode) return
        store(ADMIN_KEY, mode)
        setAdminMode(mode)
      })
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    const timer = window.setInterval(refresh, 15 * 60_000)
    return () => {
      alive = false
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
    store(ENABLED_KEY, next ? 'on' : 'off')
    setEnabledState(next)
  }, [])

  const saveAdminMode = useCallback(async (mode: AdminMode) => {
    if (!supabase) throw new Error('Supabase')
    const { error } = await supabase.from('system_config').upsert({ key: 'season_override', value: mode })
    if (error) throw error
    store(ADMIN_KEY, mode)
    setAdminMode(mode)
  }, [])

  const value = useMemo<SeasonState>(
    () => ({ season, current, enabled, setEnabled, adminMode, saveAdminMode }),
    [season, current, enabled, setEnabled, adminMode, saveAdminMode],
  )
  return <SeasonContext.Provider value={value}>{children}</SeasonContext.Provider>
}

export function useSeason() {
  const ctx = useContext(SeasonContext)
  if (!ctx) throw new Error('useSeason must be used within SeasonProvider')
  return ctx
}
