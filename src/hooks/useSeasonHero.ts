import { useTranslation } from 'react-i18next'
import { useSeason } from './useSeason'

/** Seasonal copy for the home hero, or null outside events (the usual headline stays). */
export function useSeasonHero() {
  const { season } = useSeason()
  const { t } = useTranslation()
  if (!season?.event) return null
  return {
    id: season.id,
    label: t(`season.${season.id}.label`),
    title: t(`season.${season.id}.title`),
    text: t(`season.${season.id}.text`),
    cta: t('season.cta'),
  }
}
