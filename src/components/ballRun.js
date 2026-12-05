// Choreographs one basketball across the hero title: it drops onto the
// first i (whose dot only appears once the ball has bounced there), hops
// dot to dot, drops through each hoop "o" (lot, code), and comes
// to rest as the full stop.

const GRAVITY_IN = 'cubic-bezier(.55,0,1,.45)' // accelerating down
const GRAVITY_OUT = 'cubic-bezier(0,.55,.45,1)' // decelerating up

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Layout position relative to root, ignoring the transforms of the
// still-animating words (offset* reports untransformed layout).
function offsetIn(el, root) {
  let x = 0
  let y = 0
  while (el && el !== root) {
    x += el.offsetLeft
    y += el.offsetTop
    el = el.offsetParent
  }
  return { x, y }
}

export function playBallRun(root) {
  if (!root) return
  const targets = [...root.querySelectorAll('[data-ball-target]')]
  const stop = targets.find((t) => t.dataset.ballTarget === 'stop')
  if (!stop) return
  const land = () => stop.classList.add('landed')
  const dot = (t) => t.classList.add('dotted')
  const dotAll = () => targets.forEach(dot)

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dotAll()
    land()
    return
  }

  let cancelled = false
  let traveller = null

  const run = async () => {
    await document.fonts.ready
    await sleep(450)
    if (cancelled) return

    const stopAnchor = stop.querySelector('.tgt-anchor')
    const size = stopAnchor.offsetWidth
    const em = parseFloat(getComputedStyle(root).fontSize)
    // centre of each landing spot, converted to the ball's top-left corner
    const pts = targets.map((t) => {
      const a = t.querySelector('.tgt-anchor')
      const o = offsetIn(a, root)
      return { x: o.x + a.offsetWidth / 2 - size / 2, y: o.y + a.offsetHeight / 2 - size / 2 }
    })

    traveller = document.createElement('span')
    traveller.className = 'ball-x'
    traveller.setAttribute('aria-hidden', 'true')
    traveller.style.width = traveller.style.height = `${size}px`
    traveller.innerHTML = `<span class="ball-y"><span class="ball-s">${stopAnchor.innerHTML}</span></span>`
    root.appendChild(traveller)
    const bx = traveller
    const by = bx.firstChild
    const bs = by.firstChild

    const X = (x) => ({ transform: `translateX(${x}px)` })
    const Y = (y) => ({ transform: `translateY(${y}px)` })
    const step = (anim) => anim.finished.then(() => { if (cancelled) throw new Error('cancelled') })

    const impact = (i, k = 1) => {
      bs.animate(
        [{ transform: 'scale(1,1)' }, { transform: `scale(${1 + 0.38 * k},${1 - 0.38 * k})` }, { transform: 'scale(1,1)' }],
        { duration: 190, easing: 'ease-out' }
      )
      dot(targets[i])
      if (targets[i] !== stop) {
        targets[i].animate(
          [{ transform: 'scale(1,1)' }, { transform: `scale(${1 + 0.14 * k},${1 - 0.14 * k})` }, { transform: 'scale(1,1)' }],
          { duration: 260, easing: 'ease-out' }
        )
      }
    }

    // A ballistic hop: x moves linearly, y rises then falls under "gravity".
    const hop = async (from, to, height, duration) => {
      const peak = Math.min(from.y, to.y) - height
      bx.animate([X(from.x), X(to.x)], { duration, easing: 'linear', fill: 'forwards' })
      bs.animate([{ transform: 'scale(0.9,1.12)' }, { transform: 'scale(1,1)' }], { duration: duration / 2, easing: 'ease-out' })
      await step(by.animate([Y(from.y), Y(peak)], { duration: duration / 2, easing: GRAVITY_OUT, fill: 'forwards' }))
      await step(by.animate([Y(peak), Y(to.y)], { duration: duration / 2, easing: GRAVITY_IN, fill: 'forwards' }))
    }

    // Through the hoop: arc over, fall straight down the middle of the "o"
    // (behind its strokes), the letter gives like a net, and the ball drops
    // out underneath and bounces once. Returns where the ball ends up.
    const swish = async (i, from, to) => {
      const t = targets[i]
      const word = t.closest('.w-in')
      const oem = parseFloat(getComputedStyle(t).fontSize)
      const above = { x: to.x, y: to.y - 0.62 * oem }
      const floor = { x: to.x + 0.08 * oem, y: to.y + 0.45 * oem }
      const dist = Math.hypot(above.x - from.x, above.y - from.y)
      const d = Math.min(800, 360 + dist * 0.45)
      const peak = Math.min(from.y, above.y) - Math.max(0.5 * em, dist * 0.25)

      // arc to just above the rim, x arriving a touch early so it drops in
      bx.animate([X(from.x), X(above.x)], { duration: d, easing: 'cubic-bezier(.2,0,.4,1)', fill: 'forwards' })
      await step(by.animate([Y(from.y), Y(peak)], { duration: d / 2, easing: GRAVITY_OUT, fill: 'forwards' }))
      await step(by.animate([Y(peak), Y(above.y)], { duration: d / 2, easing: GRAVITY_IN, fill: 'forwards' }))

      // through: the word paints over the ball, so the strokes hide it
      word.style.position = 'relative'
      word.style.zIndex = '2'
      const fall = 150
      bs.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(0.82,0.9)' }, { transform: 'scale(1,1)' }], { duration: fall * 2 })
      t.animate(
        [
          { transform: 'scale(1,1)' },
          { transform: 'scale(0.94,1.1)', offset: 0.35 },
          { transform: 'scale(1.03,0.97)', offset: 0.7 },
          { transform: 'scale(1,1)' },
        ],
        { duration: 420, delay: fall * 0.6, easing: 'ease-out' }
      )
      dot(t)
      bx.animate([X(above.x), X(floor.x)], { duration: fall * 2, easing: 'linear', fill: 'forwards' })
      await step(by.animate([Y(above.y), Y(floor.y)], { duration: fall * 2, easing: 'linear', fill: 'forwards' }))
      word.style.zIndex = ''
      word.style.position = ''

      // a little bounce on the way out
      bs.animate(
        [{ transform: 'scale(1,1)' }, { transform: 'scale(1.3,0.7)' }, { transform: 'scale(1,1)' }],
        { duration: 170, easing: 'ease-out' }
      )
      return floor
    }

    try {
      const first = pts[0]
      bx.animate([X(first.x), X(first.x)], { duration: 1, fill: 'forwards' })
      bx.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 })
      await step(by.animate([Y(first.y - 5 * em), Y(first.y)], { duration: 430, easing: GRAVITY_IN, fill: 'forwards' }))
      impact(0)
      await hop(first, first, 0.6 * em, 400)
      impact(0, 0.6)

      let from = pts[0]
      for (let i = 1; i < pts.length; i++) {
        const b = pts[i]
        if (targets[i].dataset.ballTarget === 'o') {
          from = await swish(i, from, b)
          continue
        }
        const dist = Math.hypot(b.x - from.x, b.y - from.y)
        await hop(from, b, Math.max(0.6 * em, dist * 0.3), Math.min(850, 380 + dist * 0.45))
        impact(i)
        from = b
      }

      dotAll()
      const last = pts[pts.length - 1]
      await hop(last, last, 0.25 * em, 260)
      impact(pts.length - 1, 0.4)
      await hop(last, last, 0.06 * em, 140)
    } catch {
      return
    } finally {
      if (!cancelled) {
        dotAll()
        land()
        traveller?.remove()
      }
    }
  }

  run()
  return () => {
    cancelled = true
    traveller?.remove()
  }
}
