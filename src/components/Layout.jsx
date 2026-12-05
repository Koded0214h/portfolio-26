import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Nav from './Nav.jsx'
import { Icon } from './Icons.jsx'
import CourtAscii from './CourtAscii.jsx'
import Lightbox from './Lightbox.jsx'
import data from '../content.js'
import { titleFor } from '../nav.js'

export default function Layout() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
    const t = titleFor(pathname)
    document.title = t ? `${t} — ${data.site.name}` : `${data.site.name} — ${data.site.tagline}`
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
