import { Link } from 'react-router-dom'
import data, { byDateDesc, formatDate } from '../content.js'
import { WritingLink } from '../components/bits.jsx'
import Hero from '../components/Hero.jsx'
import Career from '../components/Career.jsx'
import ProjectDeck from '../components/ProjectDeck.jsx'
import Awards from '../components/Awards.jsx'
import ToolStrip from '../components/ToolStrip.jsx'
import { TalkFeature, TalkRows } from '../components/Talks.jsx'

// The section rule: a line that rises into a notch holding the title,
// like the notch on a MacBook screen, then carries on to the link.
const Slope = ({ flip }) => (
  <svg className={flip ? 'notch-slope flip' : 'notch-slope'} viewBox="0 0 32 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 100 C 14 100, 12 0, 26 0 L 32 0" vectorEffect="non-scaling-stroke" />
  </svg>
)

function SectionHead({ id, title, to, more }) {
  return (
    <div className="sec-head">
      <span className="notch-line notch-lead" />
      <Slope />
      <h2 id={id} className="notch-title">{title}</h2>
      <Slope flip />
      <span className="notch-line notch-rest">
        {to && <Link to={to} className="sec-more">{more}</Link>}
      </span>
    </div>
  )
}

export default function Home() {
  const { site } = data
  // Selected work: the first five projects, in data.json order.
  const deck = data.projects.slice(0, 5)
  // Other creations: the playground, minus anything marked `home: false`.
  const creations = data.playground.filter((t) => t.home !== false)
  const writing = [...data.writing].sort(byDateDesc).slice(0, 4)
  const reading = data.archive.books.filter((b) => b.status === 'Reading')
  // Speaking: the latest talk with a photo, then the three most recent others.
  const talk = data.speaking.find((s) => s.photo)
  const sessions = data.speaking.filter((s) => s !== talk).sort(byDateDesc).slice(0, 3)

  return (
    <>
      <Hero />
      <ToolStrip />

      <section className="home-section" aria-labelledby="h-exp">
        <SectionHead id="h-exp" title="Experience" to="/experience" more="Full experience" />
        <Career items={data.experience} resume={site.resume} compact />
      </section>

      <section className="home-section" aria-labelledby="h-awards">
        <SectionHead id="h-awards" title="Recognitions & awards" to="/achievements" more="Full record" />
        <Awards />
      </section>

      <section className="home-section" aria-labelledby="h-work">
        <SectionHead id="h-work" title="Selected work" to="/projects" more="All projects" />
        <ProjectDeck projects={deck} />
      </section>

      {creations.length > 0 && (
        <section className="home-section" aria-labelledby="h-other">
          <SectionHead id="h-other" title="Other creations" to="/playground" more="Open the playground" />
          <ul className="creations">
            {creations.map((t) => {
              const card = (
                <>
                  <span className="creation-kind">{t.kind}</span>
                  <span className="creation-title">{t.title}</span>
                  <span className="creation-summary">{t.summary}</span>
                </>
              )
              return (
                <li key={t.slug}>
                  {t.direct
                    ? <a href={t.url} target="_blank" rel="noreferrer">{card}</a>
                    : <Link to={`/playground#${t.slug}`}>{card}</Link>}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {talk && (
        <section className="home-section" aria-labelledby="h-speaking">
          <SectionHead id="h-speaking" title="Speaking" to="/speaking" more="All talks and teaching" />
          <TalkFeature t={talk} />
          {sessions.length > 0 && <TalkRows items={sessions} />}
        </section>
      )}

      <section className="home-section" aria-labelledby="h-index">
        <SectionHead id="h-index" title="The intellectual index" to="/archive" more="Browse the archive" />
        <div className="intellect-grid">
          <ul className="interests">
            {data.archive.interests.map((i) => (
              <li key={i.title}>
                <span className="interest-name">{i.title}</span>
                <span className="interest-note">{i.note}</span>
              </li>
            ))}
          </ul>
          <div className="shelf">
            {reading.length > 0 && (
              <>
                <h3>On the desk</h3>
                <ul>{reading.map((b) => <li key={b.title}><cite>{b.title}</cite> by {b.by}</li>)}</ul>
              </>
            )}
            <h3>On screen</h3>
            <ul>{data.archive.screen.slice(0, 4).map((m) => <li key={m.title}><cite>{m.title}</cite> ({m.year})</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="home-section" aria-labelledby="h-writing">
        <SectionHead id="h-writing" title="Recent writing" to="/writing" more="All writing" />
        <ul className="rows">
          {writing.map((w) => (
            <li key={w.slug}>
              <WritingLink w={w} className="row">
                <time dateTime={w.date}>{formatDate(w.date)}</time>
                <span className="row-title">{w.title}</span>
                <span className="row-tag">{w.category}</span>
              </WritingLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="h-now">
        <SectionHead id="h-now" title="Currently" />
        <dl className="now-list">
          {data.now.map((n) => (
            <div key={n.verb}>
              <dt>{n.verb}</dt>
              <dd>{n.what}</dd>
            </div>
          ))}
        </dl>
      </section>

    </>
  )
}
