import { formatDate, pic } from '../content.js'

// Talks with a photo get the big treatment: the photo from the room on one
// side, what the session was about on the other.
// Data: data.json → speaking. A talk can have "photo", "photoAlt", "link"
// and "linkLabel"; "date" is optional.
export function TalkFeature({ t, as: H = 'h3' }) {
  const meta = [t.event, t.location, formatDate(t.date)].filter(Boolean).join(', ')
  return (
    <article className="talk">
      <a className="talk-photo" href={pic(t.photo)} target="_blank" rel="noreferrer" aria-label={`Open the photo: ${t.photoAlt}`}>
        <img src={pic(t.photo, 'md')} alt={t.photoAlt} loading="lazy" decoding="async" />
      </a>
      <div className="talk-body">
        <p className="talk-kind">{t.kind}</p>
        <H className="talk-title">{t.title}</H>
        <p className="talk-meta">{meta}</p>
        <p className="talk-sum">{t.summary}</p>
        {t.link && (
          <a className="talk-link" href={t.link} target="_blank" rel="noreferrer">
            {t.linkLabel ?? 'Slides and recording'}
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
          </a>
        )}
      </div>
    </article>
  )
}

// Everything else, as compact rows.
export function TalkRows({ items }) {
  return (
    <ul className="talk-rows">
      {items.map((s) => (
        <li key={s.title + s.date}>
          <span className="talk-row-kind">{s.kind}</span>
          <span className="talk-row-title">{s.title}</span>
          <span className="talk-row-event">{s.event}</span>
        </li>
      ))}
    </ul>
  )
}
