import { LOGOS } from './logos.js'
import data from '../content.js'
import { Ball } from './Icons.jsx'

// A tilted ticker of the languages and tools I work with, tucked under the
// hero. The list lives in data.json → stack; each name needs a logo in logos.js.

function Run({ items, hidden }) {
  return (
    <ul className="strip-run" aria-hidden={hidden || undefined}>
      {items.map((name) => {
        const logo = LOGOS[name]
        return (
          <li key={name} style={logo ? { '--brand': `#${logo.hex}` } : undefined}>
            {logo && (
              <svg viewBox={logo.vb ?? '0 0 24 24'} aria-hidden="true" focusable="false"><path d={logo.path} /></svg>
            )}
            <span>{name}</span>
            <Ball className="strip-ball" />
          </li>
        )
      })}
    </ul>
  )
}

function Strip({ items, className = '', label }) {
  return (
    <div className={`strip ${className}`} role={label ? 'region' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <div className="strip-track">
        <Run items={items} />
        <Run items={items} hidden />
      </div>
    </div>
  )
}

// One strip on wide screens; on phones the list splits across two strips
// that cross and run in opposite directions.
export default function ToolStrip() {
  const items = data.stack ?? []
  if (!items.length) return null
  const half = Math.ceil(items.length / 2)
  return (
    <div className="strips">
      <Strip items={items} className="strip-wide" label="Languages and tools I work with" />
      <Strip items={items.slice(0, half)} className="strip-narrow" />
      <Strip items={items.slice(half)} className="strip-narrow strip-back" />
    </div>
  )
}
