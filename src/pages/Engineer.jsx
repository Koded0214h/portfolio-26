import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import data, { formatMonth } from '../content.js'
import { Empty, Filters, PageHead, Plate } from '../components/bits.jsx'
import NotFound from './NotFound.jsx'
import Career from '../components/Career.jsx'
import { ProjectCard } from '../components/ProjectDeck.jsx'
import { Icon } from '../components/Icons.jsx'

const nameOf = (slug) =>
  data.projects.find((p) => p.slug === slug)?.title ?? data.work.find((w) => w.slug === slug)?.title ?? slug
const hrefOf = (slug) =>
  data.projects.some((p) => p.slug === slug) ? `/projects/${slug}` : data.work.some((w) => w.slug === slug) ? `/work#${slug}` : null

export function Projects() {
  // Only the eight featured projects, in the order set in data.json.
  const projects = data.projects.filter((p) => p.featured)
  const statuses = [...new Set(projects.map((p) => p.status))]
  const [status, setStatus] = useState('All')
  const list = projects.filter((p) => status === 'All' || p.status === status)
  const github = data.site.socials.find((s) => s.icon === 'github')?.url

  return (
    <div className="page">
      <PageHead
        title="Projects"
        lede="Things I built on my own time because I wanted them to exist. The bigger ones have case studies explaining how and why."
      />
      {statuses.length > 1 && <Filters label="Filter by status" options={statuses} value={status} onChange={setStatus} />}
      <ul className="dk-list dk-grid">
        {list.map((p, i) => <ProjectCard key={p.slug} p={p} i={i} n={list.length} short />)}
        {/* the last card sends people to GitHub for everything else */}
        <li className="dk-card dk-static seen gh-card">
          <a className="gh-card-link" href={github} target="_blank" rel="noreferrer">
            <span className="gh-card-mark"><Icon name="github" size={30} /></span>
            <span className="gh-card-title">Everything else is on GitHub</span>
            <span className="gh-card-text">
              Over 100 repositories: experiments, hackathon builds, tools and the code behind everything on this page.
            </span>
            <span className="gh-card-cta">
              Open my GitHub
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
            </span>
          </a>
        </li>
      </ul>
      {list.length === 0 && <Empty>No projects with that status yet. Choose another filter.</Empty>}
    </div>
  )
}

function Block({ title, children }) {
  if (!children || (Array.isArray(children) && children.length === 0)) return null
  return (
    <section className="cs-block">
      <h2>{title}</h2>
      <div className="cs-body">{children}</div>
    </section>
  )
}

function Notes({ items }) {
  if (!items?.length) return null
  return (
    <dl className="notes">
      {items.map((d) => (
        <div key={d.title}>
          <dt>{d.title}</dt>
          <dd>{d.body}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ProjectDetail() {
  const { slug } = useParams()
  const idx = data.projects.findIndex((p) => p.slug === slug)
  const p = data.projects[idx]
  if (!p) return <NotFound />
  const cs = p.caseStudy ?? {}
  // "Next" stays within the eight on the projects page when this is one of them.
  const ring = p.featured ? data.projects.filter((q) => q.featured) : data.projects
  const next = ring[(ring.indexOf(p) + 1) % ring.length]

  return (
    <article className="page case">
      <Link to="/projects" className="back">All projects</Link>
      <header className="case-head">
        <h1 className="page-title">{p.title}</h1>
        <p className="page-lede">{p.summary}</p>
        <dl className="facts">
          <div><dt>Year</dt><dd>{p.year}</dd></div>
          <div><dt>Status</dt><dd>{p.status}</dd></div>
          <div><dt>Stack</dt><dd>{p.stack.join(', ')}</dd></div>
          {(p.links?.code || p.links?.live) && (
            <div>
              <dt>Links</dt>
              <dd className="facts-links">
                {p.links.code && <a href={p.links.code} target="_blank" rel="noreferrer">Source code</a>}
                {p.links.live && <a href={p.links.live} target="_blank" rel="noreferrer">Live site</a>}
              </dd>
            </div>
          )}
        </dl>
      </header>
      <div className="case-plate"><Plate project={p} /></div>

      <div className="case-body">
        <Block title="Context">{cs.context && <p>{cs.context}</p>}</Block>
        <Block title="The problem">{cs.problem && <p>{cs.problem}</p>}</Block>
        <Block title="Architecture">{cs.architecture && <p>{cs.architecture}</p>}</Block>
        <Block title="Decisions and trade-offs">{cs.decisions?.length > 0 && <Notes items={cs.decisions} />}</Block>
        <Block title="Implementation">{cs.implementation && <p>{cs.implementation}</p>}</Block>
        <Block title="Challenges">{cs.challenges?.length > 0 && <Notes items={cs.challenges} />}</Block>
        <Block title="Outcomes and lessons">{cs.outcomes && <p>{cs.outcomes}</p>}</Block>
      </div>

      {next && next !== p && (
        <Link to={`/projects/${next.slug}`} className="next">
          <span>Next project</span>
          <strong>{next.title}</strong>
        </Link>
      )}
    </article>
  )
}

export function Work() {
  return (
    <div className="page">
      <PageHead
        title="Work"
        lede="Engineering I did with teams, for clients and inside organisations. Confidential details are left out, but the decisions are not."
      />
      {data.work.length === 0 && <Empty>No work entries yet.</Empty>}
      <ol className="entries">
        {data.work.map((w) => (
          <li key={w.slug} id={w.slug} className="entry">
            <div className="entry-side">
              <p className="entry-year">{w.year}</p>
              <p>{w.org}</p>
              <p className="muted">{w.role}</p>
            </div>
            <div className="entry-main">
              <h2>{w.title}</h2>
              <p className="entry-summary">{w.summary}</p>
              {w.contributions?.length > 0 && (
                <ul className="bullets">{w.contributions.map((c) => <li key={c}>{c}</li>)}</ul>
              )}
              <ul className="tags">{w.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Experience() {
  return (
    <div className="page">
      <PageHead title="Experience" lede="Where I've worked, newest first." />
      <Career items={data.experience} resume={data.site.resume} as="h2" />
    </div>
  )
}

export function Skills() {
  return (
    <div className="page">
      <PageHead
        title="Skills"
        lede="No percentage bars. Each skill links to the work where I actually used it."
      />
      <div className="skills">
        {data.skills.map((group) => (
          <section key={group.category} className="skill-group">
            <h2>{group.category}</h2>
            <dl>
              {group.items.map((s) => (
                <div key={s.name} className="skill">
                  <dt>{s.name}</dt>
                  <dd>
                    {s.usedIn?.length ? (
                      s.usedIn.map((slug, i) => {
                        const href = hrefOf(slug)
                        return (
                          <span key={slug}>
                            {i > 0 && ', '}
                            {href ? <Link to={href}>{nameOf(slug)}</Link> : nameOf(slug)}
                          </span>
                        )
                      })
                    ) : (
                      <span className="muted">Everyday use</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  )
}
