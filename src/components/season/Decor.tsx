import { useId } from 'react'

/**
 * Seasonal ornaments, drawn as SVG so they stay sharp, weigh nothing and follow the brand palette:
 * deep green, imperial gold, burgundy, warm white and champagne.
 */

/** Santa hat that sits on the "I" of the monogram. Same geometry as the one on the opening screen. */
export function SantaHat({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 200 170" className={`ih-hat ${className}`} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}v`} x1="10%" y1="80%" x2="90%" y2="10%">
          <stop offset="0" stopColor="#5e0f1c" />
          <stop offset="0.45" stopColor="#9b1b2e" />
          <stop offset="0.8" stopColor="#c0283c" />
          <stop offset="1" stopColor="#8a1626" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf8" />
          <stop offset="1" stopColor="#e9e1d1" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a27b36" />
          <stop offset="0.5" stopColor="#f4e4b8" />
          <stop offset="1" stopColor="#a27b36" />
        </linearGradient>
      </defs>
      <path d="M30 138C40 84 76 34 128 22c30-7 54 8 58 46-9-11-24-16-36-11-11 26-2 56 22 81Z" fill={`url(#${id}v)`} />
      <path d="M62 120C72 82 98 46 132 34" stroke="#fff" strokeOpacity="0.18" strokeWidth="7" strokeLinecap="round" fill="none" />
      <rect x="16" y="126" width="170" height="36" rx="18" fill={`url(#${id}f)`} />
      <path d="M26 132h150" stroke={`url(#${id}g)`} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="184" cy="76" r="17" fill={`url(#${id}f)`} />
      <circle cx="179" cy="71" r="5" fill="#fff" opacity="0.8" />
    </svg>
  )
}

/**
 * Scalloped garland of glass bulbs for the header. Drawn once at a fixed height and cropped
 * to the screen width, so bulbs keep their shape on every device.
 */
export function Garland({ className = '' }: { className?: string }) {
  const span = 96
  const swags = 26
  const tones = ['#f4e4b8', '#b3243a', '#2f7a57', '#fffaf0', '#c9a35d']
  let d = 'M0 3'
  const bulbs: { x: number; y: number; c: string }[] = []
  for (let i = 0; i < swags; i += 1) {
    const x0 = i * span
    d += ` Q${x0 + span / 2} 17 ${x0 + span} 3`
    bulbs.push({ x: x0 + span * 0.25, y: 9.2, c: tones[(i * 2) % tones.length] })
    bulbs.push({ x: x0 + span * 0.5, y: 10.5, c: tones[(i * 2 + 1) % tones.length] })
    bulbs.push({ x: x0 + span * 0.75, y: 9.2, c: tones[(i * 2 + 3) % tones.length] })
  }
  return (
    <svg viewBox={`0 0 ${span * swags} 26`} preserveAspectRatio="xMidYMin slice" className={`ih-lights ${className}`} aria-hidden focusable="false">
      <path d={d} stroke="#4a3a1e" strokeOpacity="0.55" strokeWidth="1" fill="none" />
      {bulbs.map((b, i) => (
        <g key={i} className="ih-bulb" style={{ ['--ih-b' as string]: i % 9 }}>
          <circle cx={b.x} cy={b.y + 6} r="7" fill={b.c} opacity="0.22" />
          <rect x={b.x - 1.4} y={b.y} width="2.8" height="2.4" rx="0.6" fill="#8a6729" />
          <ellipse cx={b.x} cy={b.y + 6.2} rx="2.9" ry="4" fill={b.c} />
          <ellipse cx={b.x - 0.9} cy={b.y + 4.8} rx="0.8" ry="1.3" fill="#fff" opacity="0.7" />
        </g>
      ))}
    </svg>
  )
}

/** Glass baubles hanging from gold threads, swinging slowly. */
export function Baubles({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  const items = [
    { x: 30, len: 46, r: 15, a: '#f4e4b8', b: '#a27b36', delay: 0 },
    { x: 78, len: 92, r: 21, a: '#c0283c', b: '#5e0f1c', delay: -1.6 },
    { x: 126, len: 30, r: 12, a: '#2f7a57', b: '#0c2e22', delay: -0.8 },
  ]
  return (
    <svg viewBox="0 0 150 140" className={`ih-baubles ${className}`} aria-hidden focusable="false">
      <defs>
        {items.map((item, i) => (
          <radialGradient key={i} id={`${id}b${i}`} cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="0.18" stopColor={item.a} />
            <stop offset="1" stopColor={item.b} />
          </radialGradient>
        ))}
      </defs>
      {items.map((item, i) => (
        <g key={i} className="ih-bauble" style={{ transformOrigin: `${item.x}px 0px`, animationDelay: `${item.delay}s` }}>
          <line x1={item.x} y1="0" x2={item.x} y2={item.len} stroke="#d8b878" strokeWidth="0.9" />
          <rect x={item.x - 3.5} y={item.len - 1} width="7" height="5" rx="1.2" fill="#c9a35d" />
          <circle cx={item.x} cy={item.len + 4 + item.r} r={item.r} fill={`url(#${id}b${i})`} />
          <path
            d={`M${item.x - item.r * 0.85} ${item.len + 4 + item.r} q${item.r * 0.85} ${item.r * 0.35} ${item.r * 1.7} 0`}
            stroke="#f4e4b8"
            strokeOpacity="0.55"
            strokeWidth="1"
            fill="none"
          />
        </g>
      ))}
    </svg>
  )
}

/** Gold-line Christmas tree with glowing ornaments and a star. */
export function ChristmasTree({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  const lights = [
    [100, 62, '#f4e4b8'],
    [86, 88, '#b3243a'],
    [116, 96, '#f4e4b8'],
    [74, 120, '#fffaf0'],
    [104, 126, '#b3243a'],
    [128, 132, '#f4e4b8'],
    [64, 156, '#f4e4b8'],
    [92, 160, '#fffaf0'],
    [122, 164, '#b3243a'],
    [142, 170, '#f4e4b8'],
    [56, 190, '#b3243a'],
    [84, 196, '#f4e4b8'],
    [114, 198, '#fffaf0'],
    [146, 200, '#b3243a'],
  ] as const
  return (
    <svg viewBox="0 0 200 250" className={`ih-tree ${className}`} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f5a42" />
          <stop offset="1" stopColor="#0c2e22" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4e4b8" />
          <stop offset="0.55" stopColor="#c9a35d" />
          <stop offset="1" stopColor="#8a6729" />
        </linearGradient>
      </defs>
      <path d="M100 30 L60 92 h18 L44 140 h22 L30 194 h22 L22 214 h156 l-30-20 h22 l-36-54 h22 l-34-48 h18Z" fill={`url(#${id}t)`} stroke={`url(#${id}g)`} strokeWidth="2" strokeLinejoin="round" />
      <path d="M70 100 Q100 116 132 96 M58 148 Q100 168 146 142 M44 200 Q100 222 160 196" stroke={`url(#${id}g)`} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.9" />
      <rect x="90" y="214" width="20" height="22" rx="3" fill="#5a3b1c" />
      <path d="M100 8 l5.6 11.4 12.6 1.8-9.1 8.9 2.1 12.5L100 36.7l-11.2 5.9 2.1-12.5-9.1-8.9 12.6-1.8Z" fill={`url(#${id}g)`} className="ih-tree-star" />
      {lights.map(([x, y, color], i) => (
        <g key={i} className="ih-bulb" style={{ ['--ih-b' as string]: i % 7 }}>
          <circle cx={x} cy={y} r="7" fill={color} opacity="0.25" />
          <circle cx={x} cy={y} r="3.2" fill={color} />
        </g>
      ))}
    </svg>
  )
}

/** Evergreen wreath with a burgundy bow and gold berries. */
export function Wreath({ className = '' }: { className?: string }) {
  const leaves = Array.from({ length: 28 }, (_, i) => (i / 28) * 360)
  return (
    <svg viewBox="0 0 120 120" className={`ih-wreath ${className}`} aria-hidden focusable="false">
      <circle cx="60" cy="60" r="38" fill="none" stroke="#173f2f" strokeWidth="14" />
      {leaves.map((deg, i) => (
        <ellipse
          key={deg}
          cx="60"
          cy="22"
          rx="5"
          ry="10"
          fill={i % 2 ? '#2a6a4c' : '#1d5139'}
          transform={`rotate(${deg + (i % 2 ? 12 : -12)} 60 60) rotate(${i % 2 ? 40 : -40} 60 22)`}
        />
      ))}
      {leaves.filter((_, i) => i % 4 === 0).map((deg) => (
        <circle key={`b${deg}`} cx="60" cy="24" r="3" fill="#d8b878" transform={`rotate(${deg + 6} 60 60)`} />
      ))}
      <path d="M60 94 l-16 18 8-1 4 7 4-22 4 22 4-7 8 1Z" fill="#7a1a2c" />
      <path d="M60 94c-12-10-24-8-22 0s14 6 22 0c8 6 20 8 22 0s-10-10-22 0Z" fill="#9b1b2e" />
      <circle cx="60" cy="94" r="4" fill="#c9a35d" />
    </svg>
  )
}

/** Small mark for the current theme, used on badges and the header switch. */
export function SeasonGlyph({ id, className = '' }: { id: string; className?: string }) {
  const common = { viewBox: '0 0 24 24', className, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  switch (id) {
    case 'christmas':
    case 'winter':
      return (
        <svg {...common}>
          <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10.5l3.5-.5.6-3.4M20 13.5l-3.5.5-.6 3.4M4 13.5l3.5.5.6 3.4M20 10.5l-3.5-.5-.6-3.4" />
        </svg>
      )
    case 'valentine':
      return (
        <svg {...common}>
          <path d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9Z" />
        </svg>
      )
    case 'spring':
    case 'womensday':
    case 'easter':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="2.4" />
          <path d="M12 9.6C10 6 10.5 3 12 3s2 3 0 6.6M14.4 12c3.6-2 6.6-1.5 6.6 0s-3 2-6.6 0M12 14.4c2 3.6 1.5 6.6 0 6.6s-2-3-0-6.6M9.6 12C6 14 3 13.5 3 12s3-2 6.6 0" />
        </svg>
      )
    case 'autumn':
      return (
        <svg {...common}>
          <path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15ZM5 19l8-8" />
        </svg>
      )
    case 'summer':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      )
    case 'nationalday':
      return (
        <svg {...common}>
          <path d="M5 21V4M5 4h14l-3 4 3 4H5" />
          <path d="M12 6.4l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2Z" fill="currentColor" stroke="none" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />
          <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z" />
        </svg>
      )
  }
}
