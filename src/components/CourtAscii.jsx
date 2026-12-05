import { useEffect, useRef, useState } from 'react'

// The footer's background: a dusk court drawn in ASCII characters. A giant
// basketball rises like the sun at the bottom, a hoop and net stand on the
// right, and a dotted shot arc drops into the rim. Built in code to fit the
// footer at any width; two layers so the ball can be orange and the rest
// faint white.

const RAMP = ' .:-=+*%#@'

// Cheap repeatable noise, so the stars don't move on every resize.
const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

function draw(cols, rows, cw, lh) {
  const W = cols * cw
  const H = rows * lh
  const ball = []
  const scene = []

  // the ball, rising from below the bottom edge
  // the hoop: top right on wide screens, above the centred text; below the
  // text on phones, where the text runs the full width
  const narrow = W < 700
  const R = narrow ? W * 0.48 : Math.min(W * 0.34, H * 0.5)
  const bx = W * 0.5
  const by = H + R * (narrow ? 0.45 : 0.55)
  const top = narrow ? 0.7 : 0.1
  // Mounted on the wall (the right edge) like an old gym hoop: the board
  // stands off the wall on a bracket, no pole.
  const boardL = W * (narrow ? 0.62 : 0.8), boardR = W * (narrow ? 0.84 : 0.9), boardT = H * top, boardB = H * (top + 0.13)
  const rimX = boardL - Math.max(W * 0.04, cw * 3), rimY = boardB - lh * 1.5, rimRX = Math.max(W * 0.04, cw * 3)
  const netB = rimY + H * 0.08
  const plateL = W - cw * 2.5
  const horizon = H * 0.86
  // the shot: a parabola from lower left into the rim
  const sx = W * 0.08, sy = H * 0.8, peakY = H * (narrow ? 0.4 : 0.24)
  const arcAt = (t) => {
    const x = sx + (rimX - sx) * t
    // quadratic through start, peak (t = 0.45) and rim
    const a = sy, b = rimY - cw * 0.2
    const y = (1 - t) * (1 - t) * a + 2 * (1 - t) * t * (peakY * 2 - (a + b) / 2) + t * t * b
    return [x, y]
  }

  for (let r = 0; r < rows; r++) {
    let lb = ''
    let ls = ''
    for (let c = 0; c < cols; c++) {
      const x = c * cw + cw / 2
      const y = r * lh + lh / 2
      let chB = ' '
      let chS = ' '

      // ball
      const dx = x - bx, dy = y - by
      const d = Math.hypot(dx, dy)
      if (d < R) {
        const edge = Math.abs(d - R) < lh * 0.55
        const seamV = Math.abs(dx) < cw * 0.6
        const seamH = Math.abs(dy) < lh * 0.5
        const curve = (sx2) => Math.abs(Math.hypot(x - (bx + sx2 * R * 1.25), y - by) - R * 0.82) < lh * 0.5
        if (edge) chB = '@'
        else if (seamV || seamH || curve(1) || curve(-1)) chB = ' '
        else {
          // lit from the top left
          const light = 1 - Math.min(1, Math.hypot(x - (bx - R * 0.35), y - (by - R * 0.55)) / (R * 1.5))
          chB = RAMP[Math.max(1, Math.min(RAMP.length - 2, Math.round(1 + light * 6 + hash(c, r) * 1.2)))]
        }
      } else {
        // backboard: outline and the small target square
        const inBoard = x >= boardL && x <= boardR && y >= boardT && y <= boardB
        const onBoardEdge = inBoard && (x - boardL < cw || boardR - x < cw || y - boardT < lh || boardB - y < lh)
        const bw = boardR - boardL, bh = boardB - boardT
        const sqL = boardL + bw * 0.3, sqR = boardR - bw * 0.3, sqT = boardT + bh * 0.4, sqB = boardB - bh * 0.15
        const onSquare = x >= sqL && x <= sqR && y >= sqT && y <= sqB && (x - sqL < cw || sqR - x < cw || y - sqT < lh || sqB - y < lh)
        // rim, net, pole
        const rimD = ((x - rimX) / rimRX) ** 2 + ((y - rimY) / (lh * 0.9)) ** 2
        const inNet = y > rimY && y < netB && Math.abs(x - rimX) < rimRX * (1 - ((y - rimY) / (netB - rimY)) * 0.35)
        // bracket: two rails from the board to the wall, a diagonal brace
        // under them, and the plate bolted to the wall
        const bh2 = boardB - boardT
        const railY = [boardT + bh2 * 0.3, boardT + bh2 * 0.7]
        const onRail = x > boardR && x < plateL && railY.some((ry) => Math.abs(y - ry) < lh * 0.5)
        const braceT = (x - boardR) / (plateL - boardR)
        const braceY = boardT + bh2 * 0.7 + braceT * bh2 * 0.9
        const onBrace = braceT > 0 && braceT < 1 && Math.abs(y - braceY) < lh * 0.5
        const onPlate = x >= plateL && y > boardT - lh && y < boardB + bh2 * 0.8

        if (onBoardEdge) chS = '#'
        else if (onSquare) chS = '+'
        else if (rimD < 1.15 && rimD > 0.45) chS = 'o'
        else if (inNet) chS = (c + r) % 2 ? '\\' : '/'
        else if (onRail) chS = '='
        else if (onBrace) chS = '\\'
        else if (onPlate) chS = (r % 3 === 1 && x > W - cw * 1.5) ? 'o' : '#'
        else if (Math.abs(y - horizon) < lh * 0.5 && d > R + cw * 2) chS = '-'
        else if (y < H * 0.55 && hash(c, r) > 0.985) chS = hash(r, c) > 0.5 ? '.' : '*'
      }

      lb += chB
      ls += chS
    }
    ball.push(lb)
    scene.push(ls)
  }

  // the shot's dots, placed along the arc
  for (let t = 0; t <= 0.97; t += 0.035) {
    const [x, y] = arcAt(t)
    const c = Math.round(x / cw - 0.5), r = Math.round(y / lh - 0.5)
    if (r < 0 || r >= rows || c < 0 || c >= cols) continue
    const row = scene[r]
    scene[r] = row.slice(0, c) + (t > 0.9 ? 'o' : '·') + row.slice(c + 1)
  }

  return { ball: ball.join('\n'), scene: scene.join('\n') }
}

export default function CourtAscii() {
  const ref = useRef(null)
  const [art, setArt] = useState({ ball: '', scene: '' })
  const [fs, setFs] = useState(11)

  useEffect(() => {
    const el = ref.current
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect
      // small characters, so the drawing has more detail
      const size = width < 600 ? 6 : width < 1100 ? 7 : 8
      const cw = size * 0.6
      const lh = size * 1.1
      setFs(size)
      setArt(draw(Math.floor(width / cw), Math.floor(height / lh), cw, lh))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="foot-art" ref={ref} aria-hidden="true" style={{ '--fs': `${fs}px` }}>
      <pre className="foot-art-scene">{art.scene}</pre>
      <pre className="foot-art-ball">{art.ball}</pre>
    </div>
  )
}
