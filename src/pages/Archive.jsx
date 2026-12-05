import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import data from '../content.js'
import { Empty, Filters, PageHead, Rating } from '../components/bits.jsx'

// Register interactive React components here and reference them via `builtin` in data.json.
const BUILTINS = {}

export function Playground() {
  const kinds = [...new Set(data.playground.map((p) => p.kind))]
  const [kind, setKind] = useState('All')
  const { hash } = useLocation()
  const list = data.playground.filter((p) => kind === 'All' || p.kind === kind)

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <div className="page">
      <PageHead
        title="Playground"
        lede="Tools, games and experiments that didn't need to be products. Where I can, you can use them right here."
      />
      <Filters label="Filter by kind" options={kinds} value={kind} onChange={setKind} />
      <div className="plays">
        {list.map((p) => {
          const Builtin = BUILTINS[p.builtin]
          return (
            <section key={p.slug} id={p.slug} className={`play${Builtin || p.embed ? ' play-live' : ''}`}>
              <div className="play-text">
                <p className="play-kind">{p.kind}, {p.year}</p>
                <h2>{p.title}</h2>
                <p>{p.summary}</p>
                {p.url && <a href={p.url} target="_blank" rel="noreferrer">Open {p.title}</a>}
              </div>
              {Builtin && <div className="play-stage"><Builtin /></div>}
              {!Builtin && p.embed && (
                <div className="play-stage">
                  <iframe src={p.embed} title={p.title} loading="lazy" />
                </div>
              )}
            </section>
          )
        })}
      </div>
      {list.length === 0 && <Empty>Nothing of that kind yet.</Empty>}
    </div>
  )
}

const TABS = [
  ['books', 'Books'],
  ['screen', 'Film & series'],
  ['interests', 'Interests'],
]

export function Archive() {
  const [tab, setTab] = useState('books')
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const items = data.archive[tab].filter(
    (x) => !needle || Object.values(x).join(' ').toLowerCase().includes(needle)
  )

  return (
    <div className="page">
      <PageHead
        title="Archive"
        lede="Not a tracker. A record of what I read, watched and kept thinking about afterwards."
      />
      <div className="toolbar">
        <div className="filters" role="tablist" aria-label="Archive sections">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} aria-pressed={tab === id} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>
        <label className="search">
          <span className="visually-hidden">Search the archive</span>
          <input type="search" placeholder="Search the archive" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      <ul className="shelf-list" role="tabpanel">
        {items.map((x) => (
          <li key={x.title} className="shelf-item">
            <div className="shelf-head">
              <h2><cite>{x.title}</cite></h2>
              {x.by && <p className="muted">{x.by}</p>}
              {x.kind && <p className="muted">{x.kind}, {x.year}</p>}
            </div>
            <div className="shelf-body">
              {(x.status || x.rating > 0) && (
                <p className="shelf-meta">
                  {x.status && <span>{x.status}</span>}
                  <Rating value={x.rating} />
                </p>
              )}
              {x.note && <p>{x.note}</p>}
              {x.passage && <blockquote>{x.passage}</blockquote>}
            </div>
          </li>
        ))}
      </ul>
      {items.length === 0 && <Empty>Nothing here matches “{q}”. Try another section or a shorter search.</Empty>}
    </div>
  )
}
