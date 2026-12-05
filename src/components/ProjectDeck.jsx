import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icons.jsx'
import { ProjectIcon } from './ProjectCards.jsx'
import { LOGOS } from './logos.js'
import { pic } from '../content.js'

// Selected work as one centred card driven by scrolling. The section is
// tall and the card sticks in place while you scroll through it: each
// project gets an equal stretch of scroll, and as you move through that
// stretch the project's screenshot slowly zooms behind the card.
// Click the card to jump to the next project.
// On each change the screenshot cross-fades behind the card, the title's
// letters roll in and the other lines come into focus one after another.
// Data: data.json → projects (first five on the home page). Each can have
// "description", the longer text on the card.

const STRETCH = 65 // vh of scrolling per project
const FILL = 0.8 // share of each stretch the balls take; the rest is reading time

function Ring({ value }) {
  const r = 15
  const c = 2 * Math.PI * r
  return (
    <svg className="dk-ring-svg" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r={r} className="dk-ring-track" />
      <circle cx="18" cy="18" r={r} className="dk-ring-fill" strokeDasharray={`${c * value} ${c}`} />
    </svg>
  )
}

// Logos for a project's stack; names without a logo are skipped, and
// repeats (Django + Django REST Framework) collapse to one.
function StackIcons({ stack, max = 5 }) {
  const seen = new Set()
  const items = []
  for (const name of stack) {
    const logo = LOGOS[name]
    if (!logo || seen.has(logo.path)) continue
    seen.add(logo.path)
    items.push([name, logo])
    if (items.length === max) break
  }
  return (
    <ul className="dk-stack">
      {items.map(([name, logo], k) => (
        <li key={name} title={name} style={{ '--k': k, '--brand': `#${logo.hex}` }}>
          <svg viewBox={logo.vb ?? '0 0 24 24'} role="img" aria-label={name}><path d={logo.path} /></svg>
        </li>
      ))}
    </ul>
  )
}

// The title, split into letters that roll up into place.
function Rolling({ text }) {
  return (
    <span className="dk-roll" aria-label={text}>
      {/* letters grouped by word, so lines only break between words */}
      {text.split(' ').map((word, w, words) => {
        const start = words.slice(0, w).join(' ').length + (w ? 1 : 0)
        return (
          <span key={w} className="dk-word" aria-hidden="true">
            {[...word].map((ch, k) => <span key={k} style={{ '--k': start + k }}>{ch}</span>)}
            {w < words.length - 1 && ' '}
          </span>
        )
      })}
    </span>
  )
}

// landing: the home page leaves out the year and solo/team (users stays).
function Content({ p, i, n, as: H = 'h3', short = false, landing = false }) {
  const live = p.links?.live
  const code = p.links?.code
  return (
    <div className="dk-content">
      <div className="dk-top dk-in" style={{ '--d': 0 }}>
        <span className="dk-kind">
          <span className="dk-icon"><ProjectIcon name={p.icon} /></span>
          {p.kind}
        </span>
        <span className="dk-ring" aria-label={`Project ${i + 1} of ${n}`}>
          <Ring value={(i + 1) / n} />
          <span>{i + 1}/{n}</span>
        </span>
      </div>

      <div className="dk-big">
        <div>
          <p className="dk-label dk-in" style={{ '--d': 1 }}>Project</p>
          <H className="dk-title"><Link to={`/projects/${p.slug}`}><Rolling text={p.title} /></Link></H>
        </div>
        <div className="dk-right">
          <p className="dk-label dk-in" style={{ '--d': 1 }}>Built with</p>
          <StackIcons stack={p.stack} />
        </div>
      </div>

      {(!landing || p.metric) && (
        <dl className="dk-meta dk-in" style={{ '--d': 3 }}>
          {!landing && <div><dt>Year</dt><dd>{p.year}</dd></div>}
          {p.metric && (
            <div className="dk-meta-mid">
              {landing ? <dd>{p.metric} users</dd> : <><dt>Users</dt><dd>{p.metric}</dd></>}
            </div>
          )}
          {!landing && <div className="dk-meta-end"><dt>Made</dt><dd>{p.team ? 'With a team' : 'Solo'}</dd></div>}
        </dl>
      )}

      <div className="dk-foot dk-in" style={{ '--d': 4 }}>
        <p className="dk-sum">{short ? p.summary : (p.description ?? p.summary)}</p>
        <div className="dk-actions">
          {code && (
            <a className="dk-gh" href={code} target="_blank" rel="noreferrer" aria-label={`${p.title} on GitHub`} title="Code on GitHub">
              <Icon name="github" size={18} />
            </a>
          )}
          {live && (
            <a className="dk-live" href={live} target="_blank" rel="noreferrer">
              Live site
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

// The same card on its own, for the projects page: a stacked list where
// each card plays its entrance when it scrolls into view.
export function ProjectCard({ p, i, n, as = 'h2', short = false }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.25 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <li ref={ref} className={`dk-card dk-static${seen ? ' seen' : ''}`} style={{ '--c': p.color ?? 'var(--accent)' }}>
      {p.image && (
        <div className="dk-bgs" aria-hidden="true"><img src={pic(p.image, 'md')} alt="" className="on" loading="lazy" decoding="async" /></div>
      )}
      <div className="dk-wash" aria-hidden="true" />
      <Content p={p} i={i} n={n} as={as} short={short} />
    </li>
  )
}


// The court look for the home deck: a hardwood half-court drawn to scale
// (20 units to the foot), basket on the right; on phones it turns so the
// basket is at the top. The paint and centre circle take the project's
// colour. As you scroll through a project a ball travels along a shot arc
// and drops through the rim (moved from the scroll handler, see SHOT).
const SHOT = { x0: 1010, y0: 830, x1: 1395, y1: 520, apex: 170 }
export function shotAt(t) {
  const x = SHOT.x0 + (SHOT.x1 - SHOT.x0) * t
  // a parabola through start, apex and the rim
  const mid = 2 * SHOT.apex - (SHOT.y0 + SHOT.y1) / 2
  const y = (1 - t) ** 2 * SHOT.y0 + 2 * (1 - t) * t * mid + t * t * SHOT.y1
  return [x, y]
}

function CourtLines({ ball }) {
  return (
    <>
      {/* paint and centre circle in the project's colour */}
      <rect className="ct-paint" x="1120" y="340" width="380" height="320" />
      <circle className="ct-paint ct-centre" cx="560" cy="500" r="120" />
      <g className="ct-line">
        <rect x="0" y="0" width="1500" height="1000" />
        <line x1="560" y1="0" x2="560" y2="1000" />
        <circle cx="560" cy="500" r="120" />
        <circle cx="560" cy="500" r="40" />
        <rect x="1120" y="340" width="380" height="320" />
        <circle cx="1120" cy="500" r="120" />
        <path d="M1500 60H1216A475 475 0 0 0 1216 940H1500" />
        <path d="M1395 420a80 80 0 0 0 0 160" />
        {[1360, 1300, 1240, 1180].map((x) => (
          <g key={x}><line x1={x} y1="340" x2={x} y2="325" /><line x1={x} y1="660" x2={x} y2="675" /></g>
        ))}
      </g>
      {/* the dotted path of the shot */}
      <path className="ct-arc" d={`M${SHOT.x0} ${SHOT.y0}Q${SHOT.x0 + (SHOT.x1 - SHOT.x0) / 2} ${2 * SHOT.apex - (SHOT.y0 + SHOT.y1) / 2} ${SHOT.x1} ${SHOT.y1}`} />
      {/* backboard, rim and net */}
      <line className="ct-board" x1="1420" y1="440" x2="1420" y2="560" />
      <line className="ct-board ct-neck" x1="1420" y1="500" x2="1380" y2="500" />
      <circle className="ct-rim" cx="1395" cy="500" r="18" />
      <g className="ct-ball" ref={ball}>
        <circle r="30" className="ct-ball-fill" />
        <g className="ct-seams">
          <circle r="30" />
          <path d="M0-30V30M-30 0H30M-19-23c8 6 11 14 11 23s-3 17-11 23M19-23c-8 6-11 14-11 23s3 17 11 23" />
        </g>
      </g>
    </>
  )
}

function Court({ ball, ballV }) {
  return (
    <div className="ct" aria-hidden="true">
      <svg className="ct-h" viewBox="0 0 1550 1000" preserveAspectRatio="xMaxYMid slice">
        <CourtLines ball={ball} />
      </svg>
      <svg className="ct-v" viewBox="0 0 1000 1550" preserveAspectRatio="xMidYMin slice">
        <g transform="translate(0 1550) rotate(-90)"><CourtLines ball={ballV} /></g>
      </svg>
    </div>
  )
}

// The ball look: the card is a basketball. Its seams (drawn here) turn as
// you scroll through a project; the project is printed across the middle.
function BallSkin() {
  return (
    <svg className="bl-seams" viewBox="0 0 100 100" aria-hidden="true">
      <g>
        <path d="M50 0V100M0 50H100" />
        <path d="M15 14c11 10 17 22 17 36s-6 26-17 36" />
        <path d="M85 14c-11 10-17 22-17 36s6 26 17 36" />
      </g>
    </svg>
  )
}

function Pill({ p, level }) {
  return (
    <div className={`dk-pill dk-pill-${level}`} style={{ '--c': p.color ?? 'var(--accent)' }} aria-hidden="true">
      <span className="dk-pill-in" key={p.slug}>
        <span className="dk-pill-l"><span className="dk-icon"><ProjectIcon name={p.icon} /></span>{p.title}</span>
        <span className="dk-pill-r">{p.kind}</span>
      </span>
    </div>
  )
}

export default function ProjectDeck({ projects, look = 'ball' }) {
  const n = projects.length
  const [active, setActive] = useState(0)
  const wrap = useRef(null) // the tall scroll track
  const deck = useRef(null) // the sticky part
  const card = useRef(null)
  const last = useRef(0)
  const ball = useRef(null) // the ball on the court, wide and phone layouts
  const ballV = useRef(null)

  // Where we are in the track decides the project and how much code is typed.
  const measure = () => {
    const w = wrap.current
    const d = deck.current
    const top = parseFloat(getComputedStyle(d).top) || 0
    const range = w.offsetHeight - d.offsetHeight
    const y = Math.min(Math.max(top - w.getBoundingClientRect().top, 0), range)
    // The last project has no reading time after it: the deck lets go as
    // soon as its bar is full.
    return { top, range, pos: range > 0 ? (y / range) * (n - 1 + FILL) : 0 }
  }

  // Pin the deck centred in the space below the (sticky) nav.
  useEffect(() => {
    const place = () => {
      const nav = document.querySelector('.nav')
      const navH = nav && getComputedStyle(nav).position === 'sticky' ? nav.offsetHeight : 0
      const free = window.innerHeight - navH - deck.current.offsetHeight
      deck.current.style.top = `${navH + Math.max(12, free / 2)}px`
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [])

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const { pos } = measure()
      const i = Math.min(Math.floor(pos), n - 1)
      // --fill (0 → 1 through each project's stretch) drives the screenshot zoom.
      const fill = Math.min(1, (pos - i) / FILL)
      deck.current.style.setProperty('--fill', fill.toFixed(4))
      const [bx, by] = shotAt(fill)
      for (const b of [ball.current, ballV.current]) b?.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(fill * 540).toFixed(0)})`)
      setActive(i)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [n])

  // A small lift as each project comes in (from below going forward,
  // from above going back).
  useEffect(() => {
    const dir = Math.sign(active - last.current)
    last.current = active
    if (!dir || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (look === 'ball') {
      // the new ball drops in and bounces: squash on landing, a small hop, settle
      card.current.animate(
        [
          { transform: 'translateY(-14%) scale(0.96, 1.04)', easing: 'cubic-bezier(.55,0,1,.45)' },
          { transform: 'translateY(0) scale(1.07, 0.92)', offset: 0.42, easing: 'cubic-bezier(0,.55,.45,1)' },
          { transform: 'translateY(-3%) scale(0.99, 1.01)', offset: 0.68, easing: 'cubic-bezier(.55,0,1,.45)' },
          { transform: 'translateY(0) scale(1.02, 0.98)', offset: 0.86 },
          { transform: 'none' },
        ],
        { duration: 620 }
      )
      return
    }
    card.current.animate(
      [{ transform: `translateY(${dir * 1.4}rem) scale(0.975)`, opacity: 0.55 }, { transform: 'none', opacity: 1 }],
      { duration: 480, easing: 'cubic-bezier(.2,.9,.3,1.1)' }
    )
  }, [active])

  // Scroll to project k (k = n: just past the deck). It lands a little way
  // into the project's stretch, not on the boundary, so small shifts (a
  // phone's address bar hiding) can't tip it back to the previous one.
  // smooth: glide there (next project); otherwise jump, so skipping several
  // projects doesn't play every bounce in between.
  const goTo = (k, smooth) => {
    const { top, range } = measure()
    const start = wrap.current.getBoundingClientRect().top + window.scrollY - top
    const to = k < n ? start + ((k + FILL * 0.15) / (n - 1 + FILL)) * range : start + range + 1
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: Math.round(to), behavior: smooth && !reduce ? 'smooth' : 'instant' })
  }
  // Clicking the card moves on to the next project (or past the deck).
  const onCardClick = (e) => {
    if (e.target.closest('a, button')) return
    goTo(active + 1, true)
  }

  const p = projects[active]

  return (
    <div className="deck-track" ref={wrap} style={{ '--stretch': `${(n - 1 + FILL) * STRETCH}vh` }}>
      <div
        className="deck"
        ref={deck}
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected projects"
        style={{ '--glow': p.color ?? 'var(--accent)' }}
      >
        <div className="deck-glow" aria-hidden="true" />

        {look !== 'ball' && (
          <div className={look === 'court' ? 'deck-pills court' : 'deck-pills'}>
            {n > 2 && <Pill p={projects[(active + 2) % n]} level={2} />}
            {n > 1 && <Pill p={projects[(active + 1) % n]} level={1} />}
          </div>
        )}

        <div
          className={look === 'card' ? 'dk-card' : `dk-card ${look}`}
          ref={card}
          style={{ '--c': p.color ?? 'var(--accent)' }}
          onClick={onCardClick}
          title="Click for the next project"
        >
          {look === 'ball' ? (
            <BallSkin />
          ) : look === 'court' ? (
            <Court ball={ball} ballV={ballV} />
          ) : (
            <>
              {/* every screenshot sits here; only the current one is visible */}
              <div className="dk-bgs" aria-hidden="true">
                {projects.map((q, k) =>
                  q.image ? <img key={q.slug} src={pic(q.image, 'md')} alt="" className={k === active ? 'on' : undefined} loading="lazy" /> : null
                )}
              </div>
              <div className="dk-wash" aria-hidden="true" />
            </>
          )}
          <Content key={active} p={p} i={active} n={n} short={look === 'ball'} landing />
        </div>

        {look === 'ball' && <div className="bl-floor" aria-hidden="true" />}
        <p className="dk-hint">Scroll, or tap the {look === 'ball' ? 'ball' : 'card'}, for the next one</p>
        {/* one button per project: jump straight to it */}
        <ul className={look === 'ball' ? 'deck-dots balls' : 'deck-dots'} aria-label="Choose a project">
          {projects.map((q, k) => (
            <li key={q.slug} className={k === active ? 'on' : undefined}>
              <button
                type="button"
                className="deck-dot"
                aria-label={`Show ${q.title}`}
                aria-current={k === active ? 'true' : undefined}
                title={q.title}
                onClick={() => k !== active && goTo(k)}
              />
            </li>
          ))}
        </ul>
      </div>
      {/* the scroll room the deck sticks through (sticky can't use padding) */}
      <div className="deck-room" aria-hidden="true" />
    </div>
  )
}
