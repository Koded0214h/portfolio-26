import data, { byDateDesc, formatDate, formatMonth } from '../content.js'
import { Empty, PageHead } from '../components/bits.jsx'
import { TalkFeature } from '../components/Talks.jsx'

function Ledger({ items, render }) {
  const years = [...new Set(items.map((i) => (i.date || '').slice(0, 4)))]
  return (
    <div className="ledger">
      {years.map((y) => (
        <section key={y} className="ledger-year">
          <h2 className="ledger-y">{y || 'Other'}</h2>
          <ul>{items.filter((i) => (i.date || '').slice(0, 4) === y).map(render)}</ul>
        </section>
      ))}
    </div>
  )
}

export function Achievements() {
  const items = [...data.achievements].sort(byDateDesc)
  return (
    <div className="page">
      <PageHead title="Achievements" lede="Hackathons, awards, scholarships and milestones, with evidence where there is some." />
      {items.length === 0 && <Empty>No achievements recorded yet.</Empty>}
      <Ledger
        items={items}
        render={(a) => (
          <li key={a.title + a.date} className="ledger-item">
            <p className="ledger-result">{a.result}</p>
            <div>
              <h3>{a.title}</h3>
              <p className="muted">{[a.kind, formatDate(a.date)].filter(Boolean).join(', ')}</p>
              <p>{a.summary}</p>
              {a.evidence && <a href={a.evidence} target="_blank" rel="noreferrer">See evidence</a>}
            </div>
          </li>
        )}
      />
    </div>
  )
}

export function Speaking() {
  // Talks with a photo go first, in full; the rest follow by year.
  const featured = data.speaking.filter((s) => s.photo)
  const items = data.speaking.filter((s) => !s.photo).sort(byDateDesc)
  return (
    <div className="page">
      <PageHead title="Speaking & community" lede="Talks, workshops, teaching and the communities I show up for." />
      {featured.length > 0 && (
        <div className="talks">{featured.map((t) => <TalkFeature key={t.title} t={t} as="h2" />)}</div>
      )}
      {featured.length + items.length === 0 && <Empty>No sessions recorded yet.</Empty>}
      <Ledger
        items={items}
        render={(s) => (
          <li key={s.title + s.date} className="ledger-item">
            <p className="ledger-result">{s.kind}</p>
            <div>
              <h3>{s.title}</h3>
              <p className="muted">{s.event}, {s.location}, {formatDate(s.date)}</p>
              <p>{s.summary}</p>
              {s.link && <a href={s.link} target="_blank" rel="noreferrer">{s.kind === 'Video' ? 'Watch' : 'Slides and recording'}</a>}
            </div>
          </li>
        )}
      />
      {data.volunteering?.length > 0 && (
        <section className="volunteer" aria-labelledby="h-vol">
          <h2 id="h-vol" className="volunteer-h">Volunteering and earlier roles</h2>
          <ul className="volunteer-list">
            {data.volunteering.map((v) => (
              <li key={v.org}>
                <h3>{v.org}</h3>
                <p className="muted">{v.role}, {formatMonth(v.start)} – {v.end ? formatMonth(v.end) : 'now'}</p>
                {v.summary && <p>{v.summary}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export function Contact() {
  const { site } = data
  return (
    <div className="page contact">
      <PageHead title="Résumé & contact" lede="The fastest way to reach me is email. I read everything and reply to most." />
      <a className="big-mail" href={`mailto:${site.email}`}>{site.email}</a>
      <div className="contact-grid">
        {site.resume && (
          <section>
            <h2>Résumé</h2>
            <p>One page, kept current.</p>
            <a className="button" href={site.resume} download>Download résumé (PDF)</a>
          </section>
        )}
        <section>
          <h2>Elsewhere</h2>
          <ul className="contact-links">
            {site.socials.map((s) => (
              <li key={s.label}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
