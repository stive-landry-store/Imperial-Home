import { useTranslation } from 'react-i18next'
import { useSeason } from '../../hooks/useSeason'
import { cn } from '../../lib/cn'
import { SeasonGlyph } from './Decor'

/** Header button: turns today's seasonal theme on or off. */
export function SeasonSwitch() {
  const { current, enabled, setEnabled } = useSeason()
  const { t } = useTranslation()
  if (!current) return null
  const label = t(`season.${current.id}.label`)
  return (
    <button
      type="button"
      onClick={() => setEnabled(!enabled)}
      className={cn(
        'ih-btn ih-season-switch inline-flex h-10 w-10 items-center justify-center rounded-full border border-line backdrop-blur',
        enabled ? 'is-on' : 'bg-[var(--card-bg)]/70 theme-muted',
      )}
      aria-pressed={enabled}
      aria-label={`${t('season.mode')} · ${label}`}
      title={`${label} — ${enabled ? t('season.on') : t('season.off')}`}
    >
      <SeasonGlyph id={current.id} className="h-4.5 w-4.5" />
    </button>
  )
}

/** Settings row with the same switch and a line of explanation. */
export function SeasonSetting() {
  const { current, enabled, setEnabled } = useSeason()
  const { t } = useTranslation()
  if (!current) return null
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => setEnabled(!enabled)}
      className="ih-set-block ih-season-setting flex w-full items-center gap-3 rounded-2xl border border-line bg-[var(--card-bg)] p-3.5 text-left"
    >
      <span className="ih-season-setting-icon grid h-10 w-10 shrink-0 place-items-center rounded-xl">
        <SeasonGlyph id={current.id} className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{t('season.mode')}</span>
        <span className="block text-[13px] leading-snug theme-muted">
          {t(`season.${current.id}.label`)} · {t('season.hint')}
        </span>
      </span>
      <span className={cn('ih-toggle relative h-7 w-12 shrink-0 rounded-full', enabled && 'is-on')} aria-hidden>
        <span className="ih-toggle-knob absolute top-1 start-1 h-5 w-5 rounded-full bg-white shadow" />
      </span>
    </button>
  )
}
