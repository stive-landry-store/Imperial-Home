import { useTranslation } from 'react-i18next'
import { useSeason } from '../../hooks/useSeason'
import { Baubles, ChristmasTree, Garland, SeasonGlyph, Wreath } from './Decor'

/** Decorations layered over the hero photo: tint, garland and, at Christmas, the tree. */
export function SeasonHeroDecor() {
  const { season } = useSeason()
  if (!season) return null
  const christmas = season.id === 'christmas'
  return (
    <div className="ih-season-hero pointer-events-none absolute inset-0 z-[5]" aria-hidden>
      <div className="ih-season-tint absolute inset-0" />
      {christmas ? <Baubles className="absolute end-2 top-0 h-24 w-auto md:end-[30%] md:h-36" /> : null}
      {christmas ? <ChristmasTree className="ih-hero-tree absolute end-10 bottom-28 hidden h-64 w-auto md:block lg:h-80" /> : null}
    </div>
  )
}

/** Small seasonal mark over a property photo. */
export function SeasonBadge() {
  const { season } = useSeason()
  const { t } = useTranslation()
  if (!season?.event) return null
  return (
    <span className="ih-season-badge pointer-events-none absolute top-3 start-3 z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide">
      <SeasonGlyph id={season.id} className="h-3.5 w-3.5" />
      {t(`season.${season.id}.label`)}
    </span>
  )
}

/** Ornament above a section heading: a wreath at Christmas, the season's mark otherwise. */
export function SeasonOrnament() {
  const { season } = useSeason()
  if (!season) return null
  if (season.id === 'christmas') return <Wreath className="ih-season-ornament relative mx-auto mb-4 h-20 w-20 md:h-24 md:w-24" />
  return <SeasonGlyph id={season.id} className="ih-season-ornament relative mx-auto mb-3 h-8 w-8 text-accent" />
}

/** Lights along the bottom edge of the header. */
export function HeaderGarland() {
  const { season } = useSeason()
  if (season?.id !== 'christmas' && season?.id !== 'newyear') return null
  return <Garland className="ih-header-garland pointer-events-none absolute inset-x-0 -bottom-[22px] h-[26px] w-full" />
}
