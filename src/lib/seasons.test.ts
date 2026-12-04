import { describe, expect, it } from 'vitest'
import { easterSunday, readAdminMode, resolveSeason, seasonById, seasonFor } from './seasons'

const on = (y: number, m: number, d: number) => seasonFor(new Date(y, m - 1, d)).id

describe('seasons', () => {
  it('computes Easter Sunday', () => {
    expect(easterSunday(2026).toDateString()).toBe(new Date(2026, 3, 5).toDateString())
    expect(easterSunday(2027).toDateString()).toBe(new Date(2027, 2, 28).toDateString())
    expect(easterSunday(2028).toDateString()).toBe(new Date(2028, 3, 16).toDateString())
  })

  it('maps each event', () => {
    expect(on(2026, 12, 1)).toBe('christmas')
    expect(on(2026, 12, 25)).toBe('christmas')
    expect(on(2026, 12, 31)).toBe('newyear')
    expect(on(2027, 1, 7)).toBe('newyear')
    expect(on(2027, 2, 14)).toBe('valentine')
    expect(on(2027, 3, 8)).toBe('womensday')
    expect(on(2027, 3, 25)).toBe('easter')
    expect(on(2027, 5, 20)).toBe('nationalday')
    expect(on(2027, 7, 15)).toBe('summer')
  })

  it('falls back to the season between events', () => {
    expect(on(2027, 1, 8)).toBe('winter')
    expect(on(2027, 4, 20)).toBe('spring')
    expect(on(2027, 10, 10)).toBe('autumn')
    expect(on(2027, 11, 30)).toBe('autumn')
  })

  it('lets the super administrator force or stop a theme', () => {
    const day = new Date(2027, 6, 10)
    expect(resolveSeason(day, 'auto', null)?.id).toBe('summer')
    expect(resolveSeason(day, 'christmas', null)?.id).toBe('christmas')
    expect(resolveSeason(day, 'off', null)).toBeNull()
    expect(resolveSeason(day, 'off', seasonById('spring'))?.id).toBe('spring')
    expect(readAdminMode('nope')).toBe('auto')
    expect(readAdminMode('easter')).toBe('easter')
  })
})
