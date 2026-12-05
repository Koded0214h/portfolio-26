import { useEffect, useState } from 'react'
import Mascot from '../components/Mascot.jsx'
import { Link, useParams } from 'react-router-dom'
import data, { pic, articleBody, byDateDesc, formatDate, readingTime } from '../content.js'
import { Empty, Filters, Markdown, PageHead, WritingLink } from '../components/bits.jsx'
import NotFound from './NotFound.jsx'

export function About() {
  const { about } = data
  return (
    <div className="page about">
      <PageHead title="About" lede={about.lede} />
      <div className="about-body">
        {about.sections.map((s) => (
          <section key={s.heading} className={s.image ? 'about-section has-figure' : 'about-section'}>
            <div className="about-text">
              <h2>{s.heading}</h2>
              <Markdown text={s.body} />
            </div>
            {s.image === 'mascot' ? (
              <figure className="about-fig about-mascot"><Mascot /></figure>
            ) : s.image ? (
              <figure className="about-fig">
                <a href={pic(s.image)} target="_blank" rel="noreferrer"><img src={pic(s.image, 'md')} alt={s.imageAlt ?? ''} loading="lazy" decoding="async" /></a>
              </figure>
            ) : null}
          </section>
        ))}
      </div>
      {about.timeline?.length > 0 && (
        <section className="about-timeline" aria-labelledby="h-timeline">
          <h2 id="h-timeline">Along the way</h2>
          <ol>
            {about.timeline.map((t) => (
              <li key={t.year + t.event}>
                <span className="tl-year">{t.year}</span>
                <span className="tl-event">{t.event}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}

export function Writing() {
  const categories = [...new Set(data.writing.map((w) => w.category))]
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const list = [...data.writing]
    .sort(byDateDesc)
    .filter((w) => cat === 'All' || w.category === cat)
    .filter((w) => !needle || `${w.title} ${w.summary}`.toLowerCase().includes(needle))

  return (
    <div className="page">
      <PageHead
        title="Writing & ideas"
        lede="Technical writing, essays and notes on systems, psychology, philosophy and basketball."
      />
      <div className="toolbar">
        <Filters label="Filter by topic" options={categories} value={cat} onChange={setCat} />
        <label className="search">
          <span className="visually-hidden">Search writing</span>
          <input type="search" placeholder="Search writing" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <ul className="articles">
        {list.map((w) => (
          <li key={w.slug}>
            <WritingLink w={w} className="article-link">
              <span className="article-meta">
                <time dateTime={w.date}>{formatDate(w.date)}</time>
                <span>{w.category}</span>
              </span>
              <span className="article-title">{w.title}</span>
              <span className="article-summary">{w.summary}</span>
            </WritingLink>
          </li>
        ))}
      </ul>
      {list.length === 0 && <Empty>Nothing matches that search. Try a different word or clear the topic filter.</Empty>}
    </div>
  )
}

function useReadingProgress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setP(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])
  return p
}

export function Article() {
  const { slug } = useParams()
  const progress = useReadingProgress()
  const a = data.writing.find((w) => w.slug === slug)
  if (!a) return <NotFound />
  const body = articleBody(a)
  const related = data.writing.filter((w) => w.slug !== a.slug && w.category === a.category).slice(0, 3)
  const others = related.length ? related : [...data.writing].sort(byDateDesc).filter((w) => w.slug !== a.slug).slice(0, 3)

  return (
    <article className="page article">
      <div
        className="progress"
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        style={{ transform: `scaleX(${progress})` }}
      />
      <Link to="/writing" className="back">All writing</Link>
      <header className="article-head">
        <p className="article-meta">
          <time dateTime={a.date}>{formatDate(a.date)}</time>
          <span>{a.category}</span>
          <span>{readingTime(body)} min read</span>
        </p>
        <h1 className="article-h1">{a.title}</h1>
        <p className="article-standfirst">{a.summary}</p>
      </header>
      {body ? <Markdown text={body} /> : a.url ? <p><a className="button" href={a.url} target="_blank" rel="noreferrer">Read it on dev.to</a></p> : <Empty>This piece hasn't been written yet.</Empty>}
      {others.length > 0 && (
        <aside className="related" aria-labelledby="h-related">
          <h2 id="h-related">{related.length ? `More on ${a.category.toLowerCase()}` : 'Keep reading'}</h2>
          <ul>
            {others.map((w) => (
              <li key={w.slug}><WritingLink w={w}>{w.title}</WritingLink></li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  )
}
