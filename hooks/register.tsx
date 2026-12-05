import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Deep blue-violet night, tinted grays.
const { theme, problems } = makeColors({
  label: 'Night sky',
  only: 'dark',
  roles: { accent: '#7aa7ff', danger: '#ff6b7a', success: '#5fd3a0', warning: '#f2b84b', pro: '#b48cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d1020',
        'surface-1': '#141831',
        'surface-2': '#1a1f3b',
        'surface-3': '#1f2544',
        'text-primary': '#eef0ff',
        'text-secondary': '#c7cbe6',
        'text-muted': '#a2a7c8',
      },
    },
  },
})

// Deterministic star field.
let seed = 7
const rand = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const stars: string[] = []
for (let i = 0; i < 140; i++) {
  const x = Math.round(rand() * 1600)
  const y = Math.round(rand() * 650)
  const r = (0.5 + rand() * 1.3).toFixed(1)
  const cls = i % 4 === 0 ? ' class="tw t' + (i % 3) + '"' : ''
  stars.push('<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + cls + '/>')
}

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#05061a"/>
<stop offset="0.55" stop-color="#121a44"/>
<stop offset="1" stop-color="#2a2160"/>
</linearGradient>
<linearGradient id="au1" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#3cf0b4" stop-opacity="0"/>
<stop offset="0.4" stop-color="#3cf0b4" stop-opacity="0.55"/>
<stop offset="0.7" stop-color="#5aa8ff" stop-opacity="0.45"/>
<stop offset="1" stop-color="#5aa8ff" stop-opacity="0"/>
</linearGradient>
<linearGradient id="au2" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#b07cff" stop-opacity="0"/>
<stop offset="0.5" stop-color="#b07cff" stop-opacity="0.4"/>
<stop offset="1" stop-color="#3cf0b4" stop-opacity="0"/>
</linearGradient>
<filter id="blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
</defs>
<style>
.a1 { animation: drift1 38s ease-in-out infinite alternate; transform-origin: 800px 250px; }
.a2 { animation: drift2 52s ease-in-out infinite alternate; transform-origin: 800px 300px; }
.tw { animation: twinkle 6s ease-in-out infinite; }
.t1 { animation-delay: 2s; }
.t2 { animation-delay: 4s; }
@keyframes drift1 { from { transform: translateX(-60px) scaleY(0.9); opacity: 0.75; } to { transform: translateX(60px) scaleY(1.1); opacity: 1; } }
@keyframes drift2 { from { transform: translateX(80px); opacity: 0.6; } to { transform: translateX(-80px); opacity: 0.95; } }
@keyframes twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
</style>
<rect width="1600" height="900" fill="url(#sky)"/>
<g fill="#ffffff">${stars.join('')}</g>
<g filter="url(#blur)">
<path class="a1" d="M-100 260 C 250 140, 550 340, 850 210 S 1400 120, 1700 230 L 1700 330 C 1400 230, 1150 330, 850 310 S 250 260, -100 360 Z" fill="url(#au1)"/>
<path class="a2" d="M-100 180 C 300 90, 700 260, 1000 150 S 1500 90, 1700 160 L 1700 230 C 1450 170, 1200 250, 950 230 S 300 170, -100 260 Z" fill="url(#au2)"/>
</g>
<path d="M0 900 L0 760 L140 700 L260 745 L420 660 L560 730 L700 690 L860 760 L1000 680 L1160 735 L1300 670 L1460 740 L1600 700 L1600 900 Z" fill="#070816"/>
</svg>`

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'night-sky', glass: { blur: 12, opacity: 0.45 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)
    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="A night sky with drifting aurora and twinkling stars" />
  })
}
