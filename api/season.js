// Imperial Home — the seasonal theme chosen by the super administrator, readable by every visitor.
// Only the key 'season_override' is read; writing stays in the database rules (super admin only).
// Conçu par stive landry store (NYAMI TCHOUPE STIVE LANDRY).
import { anonClient, serviceClient } from './_lib/env.js'

const ALLOWED = new Set([
  'auto',
  'off',
  'christmas',
  'newyear',
  'valentine',
  'womensday',
  'easter',
  'nationalday',
  'summer',
  'winter',
  'spring',
  'autumn',
])

export default async function handler(_req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=300')
  const client = serviceClient() || anonClient()
  let mode = 'auto'
  if (client) {
    const { data } = await client.from('system_config').select('value').eq('key', 'season_override').maybeSingle()
    const value = typeof data?.value === 'string' ? data.value : ''
    if (ALLOWED.has(value)) mode = value
  }
  res.status(200).json({ mode })
}
