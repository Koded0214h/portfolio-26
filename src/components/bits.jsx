import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { marked } from 'marked'
import { pic } from '../content.js'

export function PageHead({ title, lede, children }) {
  return (
    <header className="page-head">
      <h1 className="page-title">{title}</h1>
      {lede && <p className="page-lede">{lede}</p>}
      {children}
    </header>
  )
}

export function Markdown({ text, className = 'prose' }) {
  const html = useMemo(() => marked.parse(text ?? ''), [text])
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
}

export function Rating({ value }) {
  if (!value) return null
  return (
    <span className="rating" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= value ? 'on' : ''} aria-hidden="true" />
      ))}
    </span>
  )
}

export function Filters({ options, value, onChange, label }) {
  return (
    <div className="filters" role="group" aria-label={label}>
      {['All', ...options].map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

export function Empty({ children }) {
  return <p className="empty">{children}</p>
}

// A generated schematic for projects without imagery: each part of the
// stack becomes a node, wired in sequence like a request path.
export function Plate({ project }) {
  if (project.image) {
    return <img className="plate plate-img" src={pic(project.image, 'md')} alt="" loading="lazy" decoding="async" />
  }
  const nodes = project.stack ?? []
  const w = 600
  const h = 340
  const pad = 48
  const step = nodes.length > 1 ? (w - pad * 2 - 120) / (nodes.length - 1) : 0
  const pts = nodes.map((n, i) => ({
    n,
    x: pad + i * step,
    y: i % 2 === 0 ? 96 : 210,
  }))
  return (
    <svg className="plate" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${project.title}: ${nodes.join(', ')}`}>
      <rect width={w} height={h} className="plate-bg" />
      {pts.slice(1).map((p, i) => (
        <path
          key={p.n}
          className="plate-wire"
          d={`M${pts[i].x + 60} ${pts[i].y + 17} C ${pts[i].x + 60 + step / 2} ${pts[i].y + 17}, ${p.x + 60 - step / 2} ${p.y + 17}, ${p.x + 60} ${p.y + 17}`}
        />
      ))}
      {pts.map((p) => (
        <g key={p.n}>
          <rect x={p.x} y={p.y} width="120" height="34" className="plate-node" />
          <text x={p.x + 60} y={p.y + 22} textAnchor="middle" className="plate-text">{p.n}</text>
        </g>
      ))}
    </svg>
  )
}

// A piece of writing: opens on dev.to (or wherever) when it has a url,
// otherwise the article page on this site.
export function WritingLink({ w, className, children }) {
  if (w.url) return <a href={w.url} className={className} target="_blank" rel="noreferrer">{children}</a>
  return <Link to={`/writing/${w.slug}`} className={className}>{children}</Link>
}
