import { useEffect, useRef } from 'react'
import data, { pic } from '../content.js'
import { Ball } from './Icons.jsx'
import { playBallRun } from './ballRun.js'
import Hoop from './Hoop.jsx'

// ==text== in the intro becomes an accent underline.
function Highlighted({ text }) {
  return text.split(/==(.+?)==/g).map((part, i) =>
    i % 2 ? <mark key={i} className="hl" style={{ '--n': (i - 1) / 2 }}>{part}</mark> : part
  )
}

// Letters the ball touches. i and j start without their dots; each dot
// appears once the ball has bounced on it. The first "o" of each word in
// site.hero.hoops is a hoop the ball drops through. The final full stop is where the ball stays.
// Click the resting ball (the full stop) and it bounces.
function bounce(e) {
  const el = e.currentTarget
  if (!el.classList.contains('landed')) return
  const ball = el.querySelector('.stop-ball')
  if (!ball || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ball.animate(
    [
      { transform: 'translateY(0) scale(1.3, 0.7)', easing: 'cubic-bezier(0,.55,.45,1)' },
      { transform: 'translateY(-2.4em) scale(0.92, 1.1) rotate(-200deg)', offset: 0.4, easing: 'cubic-bezier(.55,0,1,.45)' },
      { transform: 'translateY(0) scale(1.3, 0.7) rotate(-360deg)', offset: 0.75, easing: 'cubic-bezier(0,.55,.45,1)' },
      { transform: 'translateY(-0.5em) scale(1, 1) rotate(-360deg)', offset: 0.87, easing: 'cubic-bezier(.55,0,1,.45)' },
      { transform: 'translateY(0) scale(1, 1) rotate(-360deg)' },
    ],
    { duration: 1000 }
  )
}

function Target({ char, kind }) {
  return (
    <span className={`tgt tgt-${kind}`} data-ball-target={kind} onClick={kind === 'stop' ? bounce : undefined}>
      <span className="tgt-ch">{char}</span>
      <span className="tgt-anchor" aria-hidden="true">
        {kind === 'stop' && <Ball className="stop-ball" />}
      </span>
    </span>
  )
}

function Word({ word, delay, last, big, hoop }) {
  let body = word.replace(/ı/g, 'i')
  let stop = null
  if (last && body.endsWith('.')) {
    body = body.slice(0, -1)
    stop = <Target char="." kind="stop" />
  }
  // In a hoop word (site.hero.hoops), the first "o" is a hoop.
  const parts = body.split(hoop ? /([ijo])/g : /([ij])/g).filter(Boolean)
  return (
    <span className={big ? 'w w-big' : 'w'}>
      <span className="w-in" style={{ '--d': `${delay}s` }}>
        {parts.map((p, k) => {
          if (p === 'i' || p === 'j') return <Target key={k} char={p} kind={p} />
          if (p === 'o' && hoop) {
            hoop = false
            return <Target key={k} char={p} kind="o" />
          }
          return <span key={k}>{p}</span>
        })}
        {stop}
      </span>
    </span>
  )
}

const bare = (w) => w.replace(/[^\p{L}]/gu, '')

function Line({ text, start, step, className, last, big, hoops = [] }) {
  const words = text.split(' ')
  return (
    <span className={`hero-line ${className}`}>
      {words.map((w, k) => (
        <span key={k}>
          {/* a lone leading "i" lands first, before the ball arrives */}
          <Word
            word={w}
            last={last && k === words.length - 1}
            big={big && bare(w) === big}
            hoop={hoops.includes(bare(w))}
            delay={k === 0 && /^[iı]$/.test(w) ? 0.2 : start + k * step}
          />
          {k < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  )
}

export default function Hero() {
  const { site } = data
  const hero = site.hero
  const [first, second] = hero.lines
  const titleRef = useRef(null)

  // The opening runs once the loading screen has cleared (see main.jsx).
  useEffect(() => {
    let live = true
    let stop
    ;(window.bootDone ?? Promise.resolve()).then(() => { if (live) stop = playBallRun(titleRef.current) })
    return () => { live = false; stop?.() }
  }, [])

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-media">
        <img src={pic(hero.image)} alt={hero.imageAlt} fetchPriority="high" decoding="async" />
      </div>
      <Hoop />

      <div className="hero-content">
        <h1 id="hero-title" className="hero-title" aria-label={site.tagline} ref={titleRef}>
          <span aria-hidden="true">
            <Line text={first} start={0.95} step={0.09} className="l1" last={!second} big={hero.big} hoops={hero.hoops} />
            {second && <Line text={second} start={1.6} step={0.07} className="l2" last big={hero.big} hoops={hero.hoops} />}
          </span>
        </h1>
        <p className="hero-intro"><Highlighted text={hero.intro} /></p>
      </div>
    </section>
  )
}
