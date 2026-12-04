import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useSeason } from '../../hooks/useSeason'
import { useTheme } from '../../hooks/useTheme'
import type { Particle, Season } from '../../lib/seasons'

/**
 * One full-screen canvas for the seasonal particles (snow, petals, confetti…).
 * A single requestAnimationFrame loop, a capped particle count, paused when the tab is hidden,
 * and nothing at all when the visitor asked for reduced motion or is in the admin console.
 */

type Flake = {
  x: number
  y: number
  r: number
  vy: number
  vx: number
  sway: number
  phase: number
  spin: number
  angle: number
  color: string
  spark: boolean
}

const PALETTES: Record<Particle, string[]> = {
  snow: ['255,255,255', '250,246,236', '240,236,228'],
  confetti: ['216,184,120', '239,225,192', '201,163,93', '255,255,255'],
  hearts: ['176,38,62', '214,90,110', '239,190,196', '201,163,93'],
  petals: ['244,205,214', '250,226,232', '255,247,236', '233,196,140'],
  leaves: ['181,112,48', '201,140,61', '139,74,38', '216,184,120'],
  motes: ['255,236,190', '255,248,225', '233,196,140'],
  flags: ['0,122,94', '206,17,38', '252,209,22'],
}

const GOLD = '216,184,120'
/** White snow disappears on the white theme: there it falls as frosted silver and champagne. */
const LIGHT_SNOW = ['184,150,92', '160,176,200', '201,170,112']

function make(width: number, height: number, season: Season, spark: boolean, anywhere: boolean, light: boolean): Flake {
  const palette = light && (season.particle === 'snow' || season.particle === 'motes') ? LIGHT_SNOW : PALETTES[season.particle]
  const small = season.particle === 'snow' || season.particle === 'motes'
  const r = spark ? 0.8 + Math.random() * 1.6 : small ? 1 + Math.random() * 2.6 : 3.5 + Math.random() * 4
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -12 - Math.random() * 40,
    r,
    vy: spark ? 0.12 + Math.random() * 0.25 : 0.25 + r * 0.12 + Math.random() * 0.35,
    vx: (Math.random() - 0.5) * 0.2,
    sway: 0.3 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.03,
    angle: Math.random() * Math.PI,
    color: spark ? GOLD : palette[Math.floor(Math.random() * palette.length)],
    spark,
  }
}

function heart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath()
  ctx.moveTo(0, s * 0.35)
  ctx.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.05, 0, -s * 0.45)
  ctx.bezierCurveTo(s * 0.45, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35)
  ctx.fill()
}

function draw(ctx: CanvasRenderingContext2D, f: Flake, kind: Particle, twinkle: number) {
  if (f.spark) {
    ctx.fillStyle = `rgba(${f.color},${0.35 + 0.55 * twinkle})`
    ctx.beginPath()
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  if (kind === 'snow' && f.r > 2.3) {
    // Larger flakes are drawn as six-armed crystals that turn slowly.
    const arm = f.r * 2.2
    ctx.save()
    ctx.translate(f.x, f.y)
    ctx.rotate(f.angle)
    ctx.strokeStyle = `rgba(${f.color},0.9)`
    ctx.lineWidth = 1
    ctx.lineCap = 'round'
    ctx.beginPath()
    for (let k = 0; k < 6; k += 1) {
      const a = (k * Math.PI) / 3
      const cx = Math.cos(a)
      const cy = Math.sin(a)
      ctx.moveTo(0, 0)
      ctx.lineTo(cx * arm, cy * arm)
      const bx = cx * arm * 0.55
      const by = cy * arm * 0.55
      const side = arm * 0.32
      ctx.moveTo(bx, by)
      ctx.lineTo(bx + Math.cos(a + 0.7) * side, by + Math.sin(a + 0.7) * side)
      ctx.moveTo(bx, by)
      ctx.lineTo(bx + Math.cos(a - 0.7) * side, by + Math.sin(a - 0.7) * side)
    }
    ctx.stroke()
    ctx.restore()
    return
  }
  if (kind === 'snow' || kind === 'motes') {
    const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2)
    glow.addColorStop(0, `rgba(${f.color},${kind === 'motes' ? 0.55 : 0.95})`)
    glow.addColorStop(1, `rgba(${f.color},0)`)
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(f.x, f.y, f.r * 2, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  ctx.save()
  ctx.translate(f.x, f.y)
  ctx.rotate(f.angle)
  ctx.fillStyle = `rgba(${f.color},0.85)`
  if (kind === 'hearts') heart(ctx, f.r)
  else if (kind === 'confetti' || kind === 'flags') ctx.fillRect(-f.r * 0.5, -f.r, f.r, f.r * 2 * Math.abs(Math.cos(f.phase)) + 0.6)
  else {
    ctx.beginPath()
    ctx.ellipse(0, 0, f.r, f.r * (kind === 'leaves' ? 0.5 : 0.6), 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function useReducedMotion() {
  const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduce(query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  return reduce
}

function Canvas({ season, leaving, light }: { season: Season; leaving: boolean; light: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let width = 0
    let height = 0
    let flakes: Flake[] = []
    let frame = 0
    let last = performance.now()

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      const base = season.event ? 1 : 0.55
      const count = Math.round(Math.min(width < 768 ? 34 : 70, (width * height) / 16000) * base)
      const sparks = season.sparks ? Math.round(count * 0.25) : 0
      flakes = [
        ...Array.from({ length: count }, () => make(width, height, season, false, true, light)),
        ...Array.from({ length: sparks }, () => make(width, height, season, true, true, light)),
      ]
    }

    const tick = (time: number) => {
      const step = Math.min(3, (time - last) / 16.7)
      last = time
      ctx.clearRect(0, 0, width, height)
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i]
        f.phase += 0.012 * step
        f.angle += f.spin * step
        f.y += f.vy * step
        f.x += (f.vx + Math.sin(f.phase) * f.sway * 0.35) * step
        if (f.y > height + 16 || f.x < -20 || f.x > width + 20) flakes[i] = make(width, height, season, f.spark, false, light)
        draw(ctx, f, season.particle, f.spark ? (Math.sin(f.phase * 4) + 1) / 2 : 1)
      }
      frame = requestAnimationFrame(tick)
    }

    const visibility = () => {
      cancelAnimationFrame(frame)
      if (document.visibilityState === 'visible') {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    resize()
    frame = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [season, light])

  return <canvas ref={ref} className={`ih-season-canvas${leaving ? ' is-leaving' : ''}`} aria-hidden data-particle={season.particle} />
}

export function SeasonalAtmosphere() {
  const { season } = useSeason()
  const { theme } = useTheme()
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const wanted = season && !reduce && !pathname.startsWith('/admin') ? season : null
  // Keep the last theme on screen while it fades out, so turning it off never "snaps".
  const [shown, setShown] = useState<Season | null>(wanted)
  const leaving = !wanted && Boolean(shown)

  if (wanted && wanted !== shown) setShown(wanted)

  useEffect(() => {
    if (wanted) return
    const timer = window.setTimeout(() => setShown(null), 700)
    return () => window.clearTimeout(timer)
  }, [wanted])

  const visible = wanted ?? shown
  return visible ? <Canvas key={visible.id} season={visible} leaving={leaving} light={theme === 'light'} /> : null
}
