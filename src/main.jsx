import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './styles.css'

// The loading screen (index.html, #boot) shows the mascot dribbling. It
// stays up for at least a moment, until the fonts are in, and until every
// image on the first screen has loaded (capped, so a slow image can't hold
// it forever). The page's animations wait for it: CSS ones through the
// "booting" class on <html>, scripted ones through window.bootDone.
const boot = document.getElementById('boot')
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const MIN_MS = reduce ? 200 : 1300
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), wait(2500)])
let finishBoot
window.bootDone = new Promise((r) => (finishBoot = r))

// Images in the first screen (lazy ones further down don't count).
const imagesIn = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const imgs = [...document.querySelectorAll('#root img')].filter(
          (i) => i.loading !== 'lazy' || i.getBoundingClientRect().top < window.innerHeight
        )
        Promise.all(
          imgs.map((i) =>
            i.complete
              ? null
              : new Promise((r) => {
                  i.addEventListener('load', r, { once: true })
                  i.addEventListener('error', r, { once: true })
                })
          )
        ).then(resolve)
      })
    )
  )

Promise.all([wait(Math.max(0, MIN_MS - performance.now())), fonts]).then(async () => {
  createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  )
  await Promise.race([imagesIn(), wait(8000)])
  document.documentElement.classList.remove('booting')
  finishBoot()
  if (boot) {
    boot.classList.add('done')
    setTimeout(() => boot.remove(), 600)
  }
})
