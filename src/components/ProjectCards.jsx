import { Link } from 'react-router-dom'
import { Icon } from './Icons.jsx'
import { pic } from '../content.js'

// Project cards. Each project can set in data.json:
//   kind   the black tag floating on the stage ("Deployment CLI")
//   color  the accent: chip dots, icon tile and button (defaults to the site accent)
//   image  a screenshot, shown as a floating window on the stage

const ArrowUpRight = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
    <path d="M5 11L11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// Line icons for the project tile (set "icon" on a project in data.json).
const ICONS = {
  rocket: 'M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9-.8-.8-2.1-.8-2.9-.1zM12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2zM9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5',
  pulse: 'M22 12h-4l-3 9L9 3l-3 9H2',
  archive: 'M3 4h18v4H3zM5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  layers: 'M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  queue: 'M3 6h13M3 12h13M3 18h13M19 6l2 2-2 2M19 14l2 2-2 2',
  zap: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
  radio: 'M4.9 19.1a10 10 0 0 1 0-14.2M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M19.1 4.9a10 10 0 0 1 0 14.2M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  stack: 'M4 4h16v5H4zM4 15h16v5H4zM8 9v6M16 9v6',
  bot: 'M12 8V4H8M4 8h16v12H4zM2 14h2M20 14h2M9 13v2M15 13v2',
  pin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  note: 'M4 3h12l4 4v14H4zM8 9h8M8 13h8M8 17h5',
  play: 'M5 3l14 9-14 9V3z',
  repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
  siren: 'M7 18v-6a5 5 0 0 1 10 0v6M5 21h14v-3H5zM12 2v2M4.2 5.2l1.4 1.4M19.8 5.2l-1.4 1.4',
  landmark: 'M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l9 5H3z',
  badge: 'M12 2l2.4 2.2 3.2-.3.7 3.1 2.8 1.6-1.3 3 1.3 3-2.8 1.6-.7 3.1-3.2-.3L12 22l-2.4-2.2-3.2.3-.7-3.1-2.8-1.6 1.3-3-1.3-3 2.8-1.6.7-3.1 3.2.3zM9 12l2 2 4-4',
}

export function ProjectIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d={ICONS[name] ?? ICONS.layers} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// The stage: a soft light panel with bits of interface floating on it
// (after a reference the owner picked). A screenshot floats in as a window
// cropped by the stage edge; the kind tag and stack chips hover over it.
function Stage({ p }) {
  const [a, b, c] = p.stack
  return (
    <div className="tc-stage" aria-hidden="true">
      {p.image ? (
        <div className="tc-window">
          <span className="tc-window-bar"><i /><i /><i /></span>
          <img src={pic(p.image, 'md')} alt="" loading="lazy" decoding="async" />
        </div>
      ) : (
        <>
          <span className="tc-big-icon"><ProjectIcon name={p.icon} /></span>
          {b && (
            <svg className="tc-wire" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M9 27 C 9 62, 34 64, 52 64" />
            </svg>
          )}
          {b && <span className="tc-chip tc-chip-b"><i />{b}</span>}
          {c && <span className="tc-chip tc-chip-c">{c}</span>}
        </>
      )}
      <span className="tc-icon"><ProjectIcon name={p.icon} /></span>
      {p.kind && <span className="tc-kind"><i />{p.kind}</span>}
      {a && <span className="tc-chip tc-chip-a"><i />{a}</span>}
    </div>
  )
}

// The pill button: label, then the arrow in a circle.
function Pill({ href, children }) {
  return (
    <a className="above pill" href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="pill-arrow"><ArrowUpRight /></span>
    </a>
  )
}

function Card({ p, size, as: H = 'h3' }) {
  const live = p.links?.live
  const code = p.links?.code
  return (
    <li className={`tc tc-${size}`} style={p.color ? { '--c': p.color } : undefined}>
      <Stage p={p} />
      <div className="tc-text">
        <H className="tc-title">
          <Link to={`/projects/${p.slug}`} className="card-cover">{p.title}</Link>
        </H>
        <p className="tc-sum">{p.summary}</p>
        {p.team && <p className="tc-team">{p.team}</p>}
      </div>
      <div className="tc-foot">
        <span className="tc-more" aria-hidden="true">How it works</span>
        {live && code && (
          <a className="above tc-gh" href={code} target="_blank" rel="noreferrer" aria-label={`${p.title} on GitHub`} title="Code on GitHub">
            <Icon name="github" size={18} />
          </a>
        )}
        {live ? <Pill href={live}>Live site</Pill> : code && <Pill href={code}>View code</Pill>}
      </div>
    </li>
  )
}

export const FeatureCard = (props) => <Card {...props} size="big" />
export const SmallCard = (props) => <Card {...props} size="small" />
