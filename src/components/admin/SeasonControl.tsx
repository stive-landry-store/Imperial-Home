import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CalendarClock, Check, ExternalLink, PowerOff, Sparkles } from 'lucide-react'
import { useSeason } from '../../hooks/useSeason'
import { ALL_SEASON_IDS, SEASON_WINDOWS, seasonFor, type AdminMode } from '../../lib/seasons'
import { SeasonGlyph } from '../season/Decor'
import { Loader } from '../ui/Loader'
import { cn } from '../../lib/cn'

/**
 * Super administrator only: choose the theme every visitor sees.
 * "Automatic" follows the calendar; "Off" stops all themes; any theme can be forced at any time.
 */
export function SeasonControl() {
  const { t } = useTranslation()
  const { adminMode, saveAdminMode } = useSeason()
  const [pending, setPending] = useState<AdminMode | null>(null)
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle')
  const today = seasonFor(new Date())

  async function choose(mode: AdminMode) {
    if (mode === adminMode || pending) return
    setPending(mode)
    setStatus('idle')
    try {
      await saveAdminMode(mode)
      setStatus('saved')
      window.setTimeout(() => setStatus('idle'), 2500)
    } catch {
      setStatus('error')
    } finally {
      setPending(null)
    }
  }

  const tile = (mode: AdminMode, active: boolean) =>
    cn(
      'ih-season-tile relative flex min-h-[4.5rem] w-full items-center gap-3 rounded-2xl border p-3 text-left touch-manipulation',
      active ? 'is-on' : 'border-line bg-[var(--card-bg)]',
      pending === mode && 'opacity-70',
    )

  return (
    <section className="ih-admin-card surface-light mt-8 max-w-2xl space-y-5 border border-line p-5 md:p-6">
      <div className="flex items-center gap-3">
        <span className="ih-season-setting-icon grid h-11 w-11 shrink-0 place-items-center rounded-2xl">
          <Sparkles className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-xl md:text-2xl">{t('season.admin.title')}</h2>
          <p className="text-sm text-[var(--surface-muted)]">{t('season.admin.lead')}</p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className={tile('auto', adminMode === 'auto')} aria-pressed={adminMode === 'auto'} onClick={() => void choose('auto')}>
          <span className="ih-season-tile-icon grid h-10 w-10 shrink-0 place-items-center rounded-xl">
            <CalendarClock className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold">{t('season.admin.auto')}</span>
            <span className="block text-[13px] text-[var(--surface-muted)]">
              {t('season.admin.calendar')} : {t(`season.${today.id}.label`)}
            </span>
          </span>
          {pending === 'auto' ? <Loader size="xs" /> : adminMode === 'auto' ? <Check className="h-5 w-5 shrink-0" /> : null}
        </button>
        <button type="button" className={tile('off', adminMode === 'off')} aria-pressed={adminMode === 'off'} onClick={() => void choose('off')}>
          <span className="ih-season-tile-icon grid h-10 w-10 shrink-0 place-items-center rounded-xl">
            <PowerOff className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold">{t('season.admin.off')}</span>
            <span className="block text-[13px] text-[var(--surface-muted)]">{t('season.admin.offHint')}</span>
          </span>
          {pending === 'off' ? <Loader size="xs" /> : adminMode === 'off' ? <Check className="h-5 w-5 shrink-0" /> : null}
        </button>
      </div>

      <p className="ih-set-title !mt-6">{t('season.admin.force')}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {ALL_SEASON_IDS.map((id) => {
          const active = adminMode === id
          return (
            <div key={id} className={cn(tile(id, active), 'p-0')} data-season-tile={id}>
              <button type="button" className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left" aria-pressed={active} onClick={() => void choose(id)}>
                <span className="ih-season-tile-icon grid h-10 w-10 shrink-0 place-items-center rounded-xl">
                  <SeasonGlyph id={id} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[15px] font-semibold">
                    {t(`season.${id}.label`)}
                    {today.id === id ? <span className="ih-season-today rounded-full px-2 py-0.5 text-[11px] font-semibold">{t('season.admin.today')}</span> : null}
                  </span>
                  <span className="block text-[13px] text-[var(--surface-muted)]">{SEASON_WINDOWS[id]}</span>
                </span>
                {pending === id ? <Loader size="xs" /> : active ? <Check className="h-5 w-5 shrink-0" /> : null}
              </button>
              <a
                href={`/?season=${id}`}
                target="_blank"
                rel="noreferrer"
                className="grid h-full min-h-[4.5rem] w-11 shrink-0 place-items-center border-s border-line opacity-60 hover:opacity-100"
                aria-label={`${t('season.admin.preview')} · ${t(`season.${id}.label`)}`}
                title={t('season.admin.preview')}
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )
        })}
      </div>

      <p className="min-h-5 text-sm" role="status">
        {status === 'saved' ? <span className="text-emerald-700">{t('season.admin.saved')}</span> : null}
        {status === 'error' ? <span className="text-red-700">{t('season.admin.error')}</span> : null}
      </p>
    </section>
  )
}
