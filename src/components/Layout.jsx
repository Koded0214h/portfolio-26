import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Nav from './Nav.jsx'
import { Icon } from './Icons.jsx'
import CourtAscii from './CourtAscii.jsx'
import Lightbox from './Lightbox.jsx'
import data from '../content.js'
import { seoFor } from '../seo.js'

export default function Layout() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
    // keep the head in step with the page (the build writes the same values
    // into each page's HTML for crawlers; this covers moving around in-app)
    const s = seoFor(pathname)
    document.title = s.title
    const set = (sel, attr, value) => {
      const el = document.head.querySelector(sel)
      if (el && value) el.setAttribute(attr, value)
    }
    set('meta[name="description"]', 'content', s.description)
    set('meta[property="og:title"]', 'content', s.title)
    set('meta[property="og:description"]', 'content', s.description)
    set('link[rel="canonical"]', 'href', s.canonical)
    set('meta[property="og:url"]', 'content', s.canonical)
  }, [pathname, hash])

  return (
    <div className="shell" data-home={pathname === '/'}>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <Lightbox />
    </div>
  )
}

// Centred sign-off: who I am, the email, then every way to reach me.
function Footer() {
  const { site } = data
  const f = site.footer ?? {}
  const links = [...site.socials.filter((s) => s.icon !== 'email'), ...(f.extra ?? [])]
  return (
    <footer className="foot">
      <CourtAscii />
      <div className="foot-in">
      {f.line && (
        <p className="foot-who">
          {f.line.map((l) => <span key={l}>{l}</span>)}
        </p>
      )}
      <a className="foot-mail" href={`mailto:${site.email}`}>{site.email}</a>
      <ul className="foot-icons">
        {links.map((s) => (
          <li key={s.label}>
            <a href={s.url} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label}>
              <Icon name={s.icon} size={22} />
            </a>
          </li>
        ))}
      </ul>
      </div>
      <p className="foot-small">
        {site.location}
        {site.resume && <> <a href={site.resume}>Résumé</a></>}
      </p>
    </footer>
  )
}
