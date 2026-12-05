import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import data, { pic } from '../content.js'

// Recognitions on the home page: the headline award set big, then the
// hackathon placings as big numerals. Data: data.json → achievements
// (an entry with "featured": true becomes the headline). An entry's
// "photo" shows as a tilted print tucked behind its tile.

function Print({ a, className = '' }) {
  if (!a.photo) return null
  return (
    <a className={`aw-photo ${className}`} href={pic(a.photo)} target="_blank" rel="noreferrer" aria-label={`Photo: ${a.photoAlt ?? a.title}`}>
      <img src={pic(a.photo, 'sm')} alt={a.photoAlt ?? ''} loading="lazy" decoding="async" />
    </a>
  )
}

const RANK = { '1st': 1, '2nd': 2, '3rd': 3 }

function Crown({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 50" aria-hidden="true" focusable="false">
      <path className="crown-body" d="M6 38 3 12l15 12 14-20 14 20 15-12-3 26Z" />
      <rect className="crown-body" x="6" y="38" width="52" height="8" rx="2" />
      <circle className="crown-gem" cx="3" cy="10" r="3.4" />
      <circle className="crown-gem" cx="32" cy="4" r="3.6" />
      <circle className="crown-gem" cx="61" cy="10" r="3.4" />
      <circle className="crown-jewel" cx="32" cy="42" r="2.4" />
    </svg>
  )
}

// Little four-point glints that pop around the crown once it lands.
const Sparkles = () => (
  <span className="crown-sparks" aria-hidden="true">
    {[0, 1, 2, 3].map((i) => (
      <svg key={i} viewBox="0 0 20 20" style={{ '--i': i }}><path d="M10 0c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z" /></svg>
    ))}
  </span>
)

function Place({ result }) {
  const first = /^1st\b/.test(result)
  const m = result.match(/^(\d)(st|nd|rd|th)\b\s*(.*)$/)
  if (m) {
    const rest = m[3].replace(/^place$/i, '')
    return (
      <span className="aw-place">
        {first && <Crown className="aw-mini-crown" />}
        {m[1]}
        <span className="aw-suf">
          <span>{m[2]}</span>
          {rest && <span className="aw-place-rest">{rest}</span>}
        </span>
      </span>
    )
  }
  return <span className="aw-place aw-place-word">{result}</span>
}

export default function Awards({ limit = 6 }) {
  const all = data.achievements
  const lead = all.find((a) => a.featured)
  const wins = all
    .filter((a) => a !== lead && a.kind === 'Hackathon')
    .sort((a, b) => (RANK[a.result.slice(0, 3)] ?? 4) - (RANK[b.result.slice(0, 3)] ?? 4))
    .slice(0, limit)

  // Start the crown drop when the section scrolls into view.
  const root = useRef(null)
  useEffect(() => {
    const el = root.current
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('crowned')
          io.disconnect()
        }
      },
      { threshold: 0.35 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Hovering the headline makes the crown hop.
  const hop = () => {
    const c = root.current.querySelector('.aw-crown')
    if (!c || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    c.animate(
      [
        { transform: 'translateY(0) rotate(-14deg)' },
        { transform: 'translateY(-0.28em) rotate(-4deg)', easing: 'cubic-bezier(.55,0,1,.45)' },
        { transform: 'translateY(0) rotate(-14deg)' },
      ],
      { duration: 520, easing: 'cubic-bezier(0,.55,.45,1)' }
    )
  }

  const title = lead?.title ?? ''
  return (
    <div className="awards" ref={root}>
      {lead && (
        <div className="aw-lead">
          <div className="aw-lead-text">
          <p className="aw-lead-title" onMouseEnter={hop}>
            <span className="aw-crowned">
              <span className="aw-crown-wrap">
                <Crown className="aw-crown" />
                <Sparkles />
              </span>
              {title[0]}
            </span>
            {title.slice(1)}.
          </p>
          <p className="aw-lead-org">{lead.org}</p>
          </div>
          <Print a={lead} className="aw-photo-lead" />
        </div>
      )}
      <ul className="aw-grid">
        {wins.map((a, k) => (
          <li key={a.title} className={`aw${a.photo ? ' has-photo' : ''}`} style={{ '--tilt': `${k % 2 ? -5 : 6}deg` }}>
            <Print a={a} />
            <Place result={a.result} />
            <h3 className="aw-name">{a.title}</h3>
            {a.summary && <p className="aw-note">{a.summary.split('. ')[0].replace(/\.$/, '')}.</p>}
            {a.prize && <p className="aw-prize">Went home with {a.prize}</p>}
          </li>
        ))}
        <li className={`aw aw-more${data.tallyPhoto ? ' has-photo' : ''}`} style={{ '--tilt': '-4deg' }}>
          {data.tallyPhoto && <Print a={data.tallyPhoto} />}
          <Link to="/achievements" className="aw-more-link">
            <span className="aw-place">&amp;</span>
            <span className="aw-name">many more wins.</span>
          </Link>
          {data.tally?.length > 0 && (
            <ul className="aw-tally">{data.tally.map((t) => <li key={t}>{t}</li>)}</ul>
          )}
        </li>
      </ul>
    </div>
  )
}
