import { useEffect, useRef, useState } from 'react'
import { formatMonth, pic } from '../content.js'
import { Ball } from './Icons.jsx'

// Experience as a run of huge company names. As you scroll, the hero's
// basketball hops from name to name and sits as the full stop of the one
// you're reading. Data: data.json → experience.
// compact (home page): just the role, dates and one line; the full
// highlights live on /experience.

const UP = 'cubic-bezier(0,.55,.45,1)'
const DOWN = 'cubic-bezier(.55,0,1,.45)'

const span = (e) => `${formatMonth(e.start)} – ${e.end ? formatMonth(e.end) : 'now'}`

export default function Career({ items, resume, as: H = 'h3', compact = false }) {
  const list = useRef(null)
  const bx = useRef(null)
  const by = useRef(null)
  const [active, setActive] = useState(0)
  const [landed, setLanded] = useState(-1)
  const at = useRef(null) // where the ball is now {x, y, size}

  // Which role is in the middle of the screen.
  useEffect(() => {
    const rows = [...list.current.querySelectorAll('.job')]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number(e.target.dataset.i))
      },
      { rootMargin: '-42% 0px -42% 0px' }
    )
    rows.forEach((r) => io.observe(r))
    return () => io.disconnect()
  }, [items])

  // Hop the ball to that role's full stop.
  useEffect(() => {
    const root = list.current
    const stop = root.querySelectorAll('.job-stop')[active]
    if (!stop) return
    const place = (animate) => {
      const r = root.getBoundingClientRect()
      const s = stop.getBoundingClientRect()
      const fs = parseFloat(getComputedStyle(stop).fontSize)
      const size = fs * (window.innerWidth <= 700 ? 0.42 : 0.3) // bigger share on phones
      const to = { x: s.left - r.left + s.width / 2 - size / 2, y: s.bottom - r.top - fs * 0.08 - size, size }
      const x = bx.current
      const y = by.current
      x.style.width = x.style.height = `${size}px`
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const from = at.current
      at.current = to
      x.getAnimations().forEach((a) => a.cancel())
      y.getAnimations().forEach((a) => a.cancel())
      x.style.transform = `translateX(${to.x}px)`
      y.style.transform = `translateY(${to.y}px)`
      if (!animate || reduce) { setLanded(active); return }
      setLanded(-1)
      const start = from ?? { x: to.x, y: to.y - fs * 1.6 }
      const peak = Math.min(start.y, to.y) - Math.max(fs * 0.5, Math.abs(to.y - start.y) * 0.18)
      const d = from ? 560 : 420
      x.animate([{ transform: `translateX(${start.x}px)` }, { transform: `translateX(${to.x}px)` }], { duration: d, easing: 'cubic-bezier(.3,0,.7,1)' })
      const fall = from
        ? y.animate(
            [
              { transform: `translateY(${start.y}px)`, easing: UP },
              { transform: `translateY(${peak}px)`, offset: 0.45, easing: DOWN },
              { transform: `translateY(${to.y}px)` },
            ],
            { duration: d }
          )
        : y.animate([{ transform: `translateY(${start.y}px)`, easing: DOWN }, { transform: `translateY(${to.y}px)` }], { duration: d })
      fall.onfinish = () => {
        setLanded(active)
        y.firstChild.animate(
          [{ transform: 'scale(1,1)' }, { transform: 'scale(1.35,0.68)' }, { transform: 'scale(1,1)' }],
          { duration: 200, easing: 'ease-out' }
        )
      }
    }
    place(true)
    const onResize = () => place(false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [active])

  return (
    <ol className={compact ? 'career compact' : 'career'} ref={list}>
      <span className="career-ball" ref={bx} aria-hidden="true">
        <span className="career-ball-y" ref={by}>
          <span className="career-ball-s"><Ball /></span>
        </span>
      </span>
      {items.map((e, i) => (
        <li key={e.org + e.start} data-i={i} className={`job${i === active ? ' is-on' : ''}${i === landed ? ' is-landed' : ''}`}>
          <H className="job-org">
            {e.url ? (
              <a className="job-org-link" href={e.url} target="_blank" rel="noreferrer">{e.org}</a>
            ) : (
              e.org
            )}
            <span className="job-stop">.</span>
          </H>
          <div className={e.photo ? 'job-body has-photo' : 'job-body'}>
            <div>
            <p className="job-role">{e.role}</p>
            <p className="job-when">
              {span(e)}
              {(e.type || e.location) && <span className="job-where">{[e.type, e.location].filter(Boolean).join(', ')}</span>}
            </p>
            {e.summary && <p className="job-sum">{e.summary}</p>}
            {!compact && e.highlights?.length > 0 && (
              <ul className="job-points">{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
            )}
            {!compact && e.tech?.length > 0 && <p className="job-tech">{e.tech.join('  /  ')}</p>}
            </div>
            {/* a photo from the job, as a small tilted print */}
            {e.photo && (
              <a className="job-photo" href={pic(e.photo)} target="_blank" rel="noreferrer" style={{ '--tilt': i % 2 ? '-3deg' : '3deg' }}>
                <img src={pic(e.photo, 'sm')} alt={e.photoAlt ?? ''} loading="lazy" decoding="async" />
              </a>
            )}
          </div>
        </li>
      ))}
      {resume && (
        <li data-i={items.length} className={`job job-cta${active === items.length ? ' is-on' : ''}${landed === items.length ? ' is-landed' : ''}`}>
          <a className="job-org job-link" href={resume} target="_blank" rel="noreferrer">
            See my résumé<span className="job-stop">.</span>
          </a>
          <div className="job-body">
            <p className="job-sum">Every role, project and award on one page.</p>
            <p className="job-when">PDF</p>
          </div>
        </li>
      )}
    </ol>
  )
}
