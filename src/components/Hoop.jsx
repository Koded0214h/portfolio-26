import { useEffect, useRef } from 'react'

// Background loop: a three-pointer, simulated with simple physics
// (gravity, a swish through the net, floor bounces, rolling friction).
// Click anywhere in the hero to shoot from there, or drag and flick.
// Every shot is a separate ball, so you can fire again while one is in the air.
// Decorative only: hidden from assistive tech and skipped for reduced motion.

const W = 600
const H = 420
const FLOOR = 404
const R = 13 // ball radius
const G = 950 // gravity, px/s²
const RIM = { x: 520, y: 124, rx: 30, ry: 7 }
const NET_TOP = RIM.y
const NET_LEN = 64
const START = { x: 30, y: 340 }
const FLIGHT = 1.3 // seconds from release to the rim

function netPath(stretch, pinch) {
  // A diamond mesh hanging from the rim, tapering toward the bottom.
  const strands = 9
  const rows = 4
  const top = (i) => RIM.x - RIM.rx + (2 * RIM.rx * i) / (strands - 1)
  const halfBottom = (RIM.rx - 11) * (1 - pinch)
  const len = NET_LEN + stretch
  const at = (i, r) => {
    const t = r / rows
    const half = RIM.rx + (halfBottom - RIM.rx) * t
    const x = RIM.x - half + (2 * half * i) / (strands - 1)
    const y = NET_TOP + len * t + Math.sin((i / (strands - 1)) * Math.PI) * 3 * t
    return [x, y]
  }
  let d = ''
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < strands; i++) {
      const [x0, y0] = r === 0 ? [top(i), NET_TOP] : at(i, r)
      if (i > 0) { const [x1, y1] = at(i - 1, r + 1); d += `M${x0} ${y0}L${x1} ${y1}` }
      if (i < strands - 1) { const [x1, y1] = at(i + 1, r + 1); d += `M${x0} ${y0}L${x1} ${y1}` }
    }
  }
  return d
}

export default function Hoop() {
  const svg = useRef(null)

  useEffect(() => {
    const root = svg.current
    const hero = root?.closest('.hero')
    if (!root || !hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tplBall = root.querySelector('.hp-ball')
    const tplShadow = root.querySelector('.hp-shadow')
    const ballLayer = root.querySelector('.hp-balls')
    const shadowLayer = root.querySelector('.hp-shadows')
    const net = root.querySelector('.hp-net')
    const plus = root.querySelector('.hp-plus')
    const tally = root.querySelector('.hp-tally')
    const hint = root.querySelector('.hp-hint')

    const FRONT = { x: RIM.x - RIM.rx, y: RIM.y }
    const BACK = { x: RIM.x + RIM.rx, y: RIM.y }
    const BOARD_X = BACK.x + 10
    const MAX_BALLS = 14

    // screen <-> svg coordinates
    const toSvg = (cx, cy) => {
      const m = root.getScreenCTM()
      if (!m) return { x: 0, y: 0 }
      const p = new DOMPoint(cx, cy).matrixTransform(m.inverse())
      return { x: p.x, y: p.y }
    }
    const heroFloor = () => toSvg(0, hero.getBoundingClientRect().bottom - 8).y

    const stats = { made: 0, taken: 0, user: false }
    let idleUntil = 0 // auto shots pause while someone is playing
    let quiet = 1.5 // seconds with no ball on screen
    let stretch = 0
    let pinch = 0

    // Every shot is its own ball, so you can keep shooting while others fly.
    const balls = []
    const spawn = (x, y, opts = {}) => {
      if (balls.length >= MAX_BALLS) kill(balls[0])
      const el = tplBall.cloneNode(true)
      const sh = tplShadow.cloneNode(true)
      ballLayer.appendChild(el)
      shadowLayer.appendChild(sh)
      const b = {
        x, y, vx: 0, vy: 0, a: Math.random() * 360, w: 0,
        phase: 'hold', t: 0, op: opts.fadeIn ? 0 : 1,
        scored: false, floor: FLOOR, from: { x, y }, user: !!opts.user,
        el, spin: el.querySelector('.hp-spin'), sh,
      }
      balls.push(b)
      return b
    }
    const kill = (b) => {
      b.el.remove()
      b.sh.remove()
      balls.splice(balls.indexOf(b), 1)
    }
    const launch = (b, vx, vy, floor = FLOOR) => {
      Object.assign(b, { vx, vy, w: vx > 0 ? -540 : 540, phase: 'flight', t: 0, from: { x: b.x, y: b.y }, floor })
    }
    // Velocity that carries the ball from `from` to just above the rim centre.
    const aim = (from, error = 0) => {
      const dist = Math.hypot(RIM.x - from.x, RIM.y - from.y)
      const T = Math.max(0.55, Math.min(1.5, 0.45 + dist / 520))
      const tx = RIM.x + error * (Math.random() * 2 - 1) * 26
      const vx = (tx - from.x) / T
      const vy = (RIM.y - 8 - from.y - 0.5 * G * T * T) / T
      return [vx, vy]
    }
    const autoShot = () => {
      const b = spawn(START.x, START.y, { fadeIn: true })
      launch(b, ...aim(START))
    }

    const collideCircle = (b, c, r) => {
      const dx = b.x - c.x
      const dy = b.y - c.y
      const d = Math.hypot(dx, dy)
      const min = R + r
      if (d >= min || d === 0) return
      const nx = dx / d
      const ny = dy / d
      b.x = c.x + nx * min
      b.y = c.y + ny * min
      const vn = b.vx * nx + b.vy * ny
      if (vn < 0) {
        b.vx -= 1.55 * vn * nx
        b.vy -= 1.55 * vn * ny
        b.w = -b.w * 0.6
      }
    }
    // Balls knock into each other (equal mass, a little energy lost).
    const collideBalls = () => {
      const live = balls.filter((b) => b.phase === 'flight' || b.phase === 'floor' || b.phase === 'roll')
      for (let i = 0; i < live.length; i++) {
        for (let j = i + 1; j < live.length; j++) {
          const p = live[i]
          const q = live[j]
          const dx = q.x - p.x
          const dy = q.y - p.y
          const d = Math.hypot(dx, dy)
          if (d >= 2 * R || d === 0) continue
          const nx = dx / d
          const ny = dy / d
          const push = (2 * R - d) / 2
          p.x -= nx * push; p.y -= ny * push
          q.x += nx * push; q.y += ny * push
          const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny
          if (rel < 0) {
            const k = -rel * 0.9
            p.vx -= k * nx; p.vy -= k * ny
            q.vx += k * nx; q.vy += k * ny
          }
        }
      }
    }

    const score = (b) => {
      b.scored = true
      if (b.user) stats.made++
      const three = b.from.x < RIM.x - 330
      plus.textContent = three ? '+3' : '+2'
      plus.classList.remove('go'); void plus.getBBox(); plus.classList.add('go')
      renderTally()
    }
    const renderTally = () => {
      if (!stats.user) return
      tally.textContent = `Made ${stats.made} of ${stats.taken}`
      tally.style.opacity = 1
      hint.style.display = 'none'
    }

    let last = performance.now()
    let raf = 0
    let running = false
    let ready = false // wait for the title sequence
    let visible = true

    const step = (b, dt) => {
      b.t += dt
      if (b.phase === 'flight' || b.phase === 'net' || b.phase === 'floor') {
        b.op = Math.min(1, b.op + dt * 5)
        const px = b.x
        const py = b.y
        b.vy += G * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.a += b.w * dt

        if (b.phase !== 'net') {
          collideCircle(b, FRONT, 2.5)
          collideCircle(b, BACK, 2.5)
          // backboard (a vertical wall behind the rim)
          if (b.x + R > BOARD_X && px + R <= BOARD_X + 2 && b.y > 18 && b.y < 106 && b.vx > 0) {
            b.x = BOARD_X - R
            b.vx = -b.vx * 0.55
          }
        }

        // Dropped cleanly through the rim: the net catches it.
        if (!b.scored && b.vy > 0 && py < RIM.y && b.y >= RIM.y && b.x > FRONT.x + 4 && b.x < BACK.x - 4) {
          b.phase = 'net'
          b.vx *= 0.15
          b.vy *= 0.45
          b.w *= 0.4
          score(b)
        }
        if (b.phase === 'net') {
          b.x += (RIM.x - b.x) * Math.min(1, dt * 10)
          b.vy -= G * dt * 0.55 // drag from the mesh
          if (b.y > NET_TOP + NET_LEN + R) { b.phase = 'floor'; b.vx = -55 }
        }
        if (b.phase === 'flight' && b.y > b.floor - R) b.phase = 'floor'
        if (b.phase === 'floor' && b.y > b.floor - R) {
          b.y = b.floor - R
          if (Math.abs(b.vy) > 70) { b.vy = -b.vy * 0.56; b.vx *= 0.85 } else { b.vy = 0; b.phase = 'roll'; b.t = 0 }
        }
        // left the scene sideways
        if (b.x < -400 || b.x > W + 600) { b.phase = 'roll'; b.t = 1.1 }
      } else if (b.phase === 'roll') {
        b.vx *= Math.pow(0.35, dt)
        b.x += b.vx * dt
        b.a += (b.vx / R) * dt * (180 / Math.PI)
        if (b.t > 1.1) b.op = Math.max(0, b.op - dt * 2.5)
        if (b.op === 0) b.phase = 'gone'
      }
    }

    const draw = (b) => {
      b.el.setAttribute('transform', `translate(${b.x} ${b.y})`)
      b.el.style.opacity = b.op
      b.spin.setAttribute('transform', `rotate(${b.a})`)
      const h = Math.max(0, b.floor - R - b.y)
      const k = Math.max(0.25, 1 - h / 420)
      b.sh.setAttribute('transform', `translate(${b.x} ${b.floor}) scale(${k} ${k})`)
      b.sh.style.opacity = b.op * k * 0.5
    }

    const frame = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now

      for (const b of balls) step(b, dt)
      collideBalls()

      // The net stretches for whichever ball is deepest in it.
      let deep = 0
      for (const b of balls) {
        if (b.phase === 'net') deep = Math.max(deep, Math.sin(Math.max(0, Math.min(1, (b.y - NET_TOP) / NET_LEN)) * Math.PI))
      }
      if (deep > 0) { stretch = 16 * deep; pinch = -0.25 * deep } else {
        stretch += (0 - stretch) * Math.min(1, dt * 6)
        pinch += (0 - pinch) * Math.min(1, dt * 6)
      }
      net.setAttribute('d', netPath(stretch, pinch))

      for (const b of [...balls]) (b.phase === 'gone' ? kill(b) : draw(b))

      quiet = balls.length ? 0 : quiet + dt
      if (quiet > 2.2 && now > idleUntil) { autoShot(); quiet = 0 }

      if (running) raf = requestAnimationFrame(frame)
    }

    const start = () => {
      if (running || !ready || !visible || document.hidden) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    const stop = () => { running = false; cancelAnimationFrame(raf) }

    // ---- interaction: click to shoot from there, or drag and flick ----
    // Anywhere in the hero counts, except links (and the title's resting
    // ball, which has its own click-to-bounce). Each press picks up a new
    // ball, so shots already in the air keep flying.
    const canShoot = (el) => !el.closest('a, button, .tgt-stop.landed')
    let drag = null
    const onDown = (e) => {
      if (e.button !== 0 || !canShoot(e.target)) return
      ready = true
      start()
      const p = toSvg(e.clientX, e.clientY)
      drag = { ball: spawn(p.x, p.y, { user: true }), start: p, pts: [{ ...p, t: e.timeStamp }], moved: false }
      hero.setPointerCapture?.(e.pointerId)
      hero.classList.add('shooting')
      e.preventDefault()
    }
    const onMove = (e) => {
      if (!drag) return
      const p = toSvg(e.clientX, e.clientY)
      drag.pts.push({ ...p, t: e.timeStamp })
      if (drag.pts.length > 6) drag.pts.shift()
      if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 8) drag.moved = true
      drag.ball.x = p.x
      drag.ball.y = p.y
    }
    const onUp = () => {
      if (!drag) return
      hero.classList.remove('shooting')
      const b = drag.ball
      const floor = Math.max(FLOOR, heroFloor())
      if (drag.moved) {
        const a = drag.pts[0]
        const z = drag.pts[drag.pts.length - 1]
        const dt = Math.max(0.016, (z.t - a.t) / 1000)
        const f = 1.15
        launch(b, Math.max(-2200, Math.min(2200, ((z.x - a.x) / dt) * f)), Math.max(-2200, Math.min(2200, ((z.y - a.y) / dt) * f)), floor)
      } else {
        launch(b, ...aim(b, 0.9), floor)
      }
      stats.user = true
      stats.taken++
      renderTally()
      idleUntil = performance.now() + 6000
      drag = null
    }
    hero.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop() })
    io.observe(root)
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVis)
    const delay = setTimeout(() => { ready = true; start() }, 3400)

    return () => {
      clearTimeout(delay); stop(); io.disconnect()
      while (balls.length) kill(balls[0])
      document.removeEventListener('visibilitychange', onVis)
      hero.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  return (
    <svg ref={svg} className="hoop" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="hp-leather" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffb27c" />
          <stop offset="0.35" stopColor="#f2772f" />
          <stop offset="0.8" stopColor="#c4541a" />
          <stop offset="1" stopColor="#8a3410" />
        </radialGradient>
        <filter id="hp-pebble" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="3" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.35 0" result="dots" />
          <feComposite in="dots" in2="SourceGraphic" operator="in" result="tex" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="tex" /></feMerge>
        </filter>
        <linearGradient id="hp-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#dfe8ee" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="hp-pole" x1="0" x2="1">
          <stop offset="0" stopColor="#3a3d42" />
          <stop offset="0.5" stopColor="#6b7077" />
          <stop offset="1" stopColor="#2a2c30" />
        </linearGradient>
        <radialGradient id="hp-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Mounted on the wall like an old gym hoop: a steel bracket runs from
          the back of the board to a plate bolted on the page's right edge
          (drawn past the viewBox; the svg overflows to the edge). */}
      <g className="hp-bracket">
        <path d="M586 40H636M586 84H636" stroke="url(#hp-pole)" strokeWidth="7" strokeLinecap="round" />
        <path d="M586 100L636 150M600 40L636 84" stroke="#3a3d42" strokeWidth="6" strokeLinecap="round" />
        <rect x="634" y="18" width="14" height="150" rx="3" fill="url(#hp-pole)" />
        {[30, 70, 115, 156].map((y) => <circle key={y} cx="641" cy={y} r="2.6" fill="#1d1f22" />)}
      </g>

      {/* glass backboard with frame and shooter's square */}
      <g>
        <rect x="452" y="18" width="136" height="88" rx="2" fill="url(#hp-glass)" stroke="#f4f4f2" strokeWidth="4" />
        <rect x="498" y="62" width="44" height="34" fill="none" stroke="#f4f4f2" strokeWidth="3" />
        <path d="M462 26l40 70M480 22l28 50" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" />
      </g>

      {/* back half of the rim (behind the ball) and the bracket */}
      <path d={`M${RIM.x - RIM.rx} ${RIM.y}A${RIM.rx} ${RIM.ry} 0 0 1 ${RIM.x + RIM.rx} ${RIM.y}`} fill="none" stroke="#b8380e" strokeWidth="3.5" />
      <path d="M512 104h16v14h-16z" fill="#c2410f" />

      {/* templates: each shot clones a ball and its shadow into the layers below */}
      <g style={{ display: 'none' }}>
        <ellipse className="hp-shadow" cx="0" cy="0" rx="18" ry="4" fill="url(#hp-shadow)" />
      </g>
      <g className="hp-shadows" />
      <g style={{ display: 'none' }}>
      <g className="hp-ball">
        <g className="hp-spin">
          <circle r={R} fill="url(#hp-leather)" filter="url(#hp-pebble)" />
          <g fill="none" stroke="#2a160b" strokeWidth="1.3" strokeLinecap="round">
            <path d={`M0 ${-R}V${R}`} />
            <path d={`M${-R} 0H${R}`} />
            <path d="M-9 -9.4c3.6 2.8 5.4 5.9 5.4 9.4s-1.8 6.6-5.4 9.4" />
            <path d="M9 -9.4c-3.6 2.8-5.4 5.9-5.4 9.4s1.8 6.6 5.4 9.4" />
          </g>
          <circle r={R} fill="none" stroke="#000" strokeOpacity="0.25" />
        </g>
      </g>
      </g>
      <g className="hp-balls" />

      {/* net and front half of the rim (in front of the ball) */}
      <path className="hp-net" d={netPath(0, 0)} fill="none" stroke="#f7f7f4" strokeWidth="1.4" strokeOpacity="0.9" strokeLinecap="round" />
      <path d={`M${RIM.x - RIM.rx} ${RIM.y}A${RIM.rx} ${RIM.ry} 0 0 0 ${RIM.x + RIM.rx} ${RIM.y}`} fill="none" stroke="#e5531b" strokeWidth="4" strokeLinecap="round" />

      <text className="hp-plus" x="548" y="160">+3</text>
      <text className="hp-hint" x={RIM.x} y="222" textAnchor="middle">Click or flick to shoot</text>
      <text className="hp-tally" x={RIM.x} y="222" textAnchor="middle" />
    </svg>
  )
}
