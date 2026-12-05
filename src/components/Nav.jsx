import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import data from '../content.js'
import { NAV } from '../nav.js'
import { Ball, Icon } from './Icons.jsx'

// Contact icons in the nav: the socials, plus WhatsApp from the footer list.
const CONTACTS = [
  ...data.site.socials,
  ...(data.site.footer?.extra ?? []).filter((s) => s.icon === 'whatsapp'),
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  // On the home page the nav sits clear over the hero photo; once you've
  // scrolled past most of the hero it gets its usual frosted background.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.7)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="nav" data-open={open} data-scrolled={scrolled}>
      <div className="nav-left">
        <Link to="/" className="logo" aria-label={`${data.site.name}, home`}>
          <Ball className="logo-ball" />
          <span className="logo-word">{data.site.name.toLowerCase()}</span>
        </Link>
        <nav aria-label="Sections" className="nav-sections">
          <ul>
            {NAV.map((n) => (
              <li key={n.path}><NavLink to={n.path}>{n.label}</NavLink></li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="nav-right">
        <ul className="nav-icons" aria-label="Contact">
          {CONTACTS.map((s) => (
            <li key={s.label}>
              <a href={s.url} aria-label={s.label} title={s.label} {...(s.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}>
                <Icon name={s.icon} />
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="nav-menu"
          aria-expanded={open}
          aria-controls="nav-panel"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      <div className="nav-panel" id="nav-panel" hidden={!open}>
        <ul>
          {NAV.map((n) => (
            <li key={n.path}><NavLink to={n.path}>{n.label}</NavLink></li>
          ))}
        </ul>
        <ul className="nav-panel-icons">
          {CONTACTS.map((s) => (
            <li key={s.label}>
              <a href={s.url} {...(s.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}>
                <Icon name={s.icon} /> {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
