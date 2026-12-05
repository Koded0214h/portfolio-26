import { useCallback, useEffect, useRef, useState } from 'react'

// Photo popup. Any link on the site that points straight at an image (the
// award prints, about-page photos, job photos, the talk photo) opens here
// instead of in a new tab: the photo grows out of where you clicked, with
// its caption underneath. Close with Esc, the button or a click outside;
// arrow keys step through the other photos in the same section.

const IS_IMAGE = /\.(jpe?g|png|webp|avif|gif)$/i

export default function Lightbox() {
  const [shot, setShot] = useState(null) // { src, alt, from: DOMRect, group: [] , i }
  const closeBtn = useRef(null)
  const lastFocus = useRef(null)

  // One listener for the whole page, so new photos work without wiring.
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = e.target.closest('a[href]')
      if (!a || !IS_IMAGE.test(a.getAttribute('href'))) return
      e.preventDefault()
      const section = a.closest('section, .awards, .about-body, .career') ?? document.body
      const group = [...section.querySelectorAll('a[href]')].filter((x) => IS_IMAGE.test(x.getAttribute('href')))
      lastFocus.current = a
      setShot({ group, i: Math.max(0, group.indexOf(a)), from: a.getBoundingClientRect() })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  const close = useCallback(() => {
    setShot(null)
    lastFocus.current?.focus({ preventScroll: true })
  }, [])
  const step = useCallback((d) => setShot((s) => s && s.group.length > 1 ? { ...s, i: (s.i + d + s.group.length) % s.group.length, from: null } : s), [])

  useEffect(() => {
    if (!shot) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    document.addEventListener('keydown', onKey)
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    closeBtn.current?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = overflow
    }
  }, [shot, close, step])

  if (!shot) return null
  const a = shot.group[shot.i]
  const src = a.getAttribute('href')
  const alt = a.querySelector('img')?.getAttribute('alt') || a.getAttribute('aria-label') || ''
  // grow out of the thumbnail that was clicked
  const f = shot.from
  const dx = f ? f.left + f.width / 2 - window.innerWidth / 2 : 0
  const dy = f ? f.top + f.height / 2 - window.innerHeight / 2 : 0

  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label={alt || 'Photo'} onClick={close} style={{ '--dx': `${dx}px`, '--dy': `${dy}px` }}>
      <figure className="lb-fig" key={src} onClick={(e) => e.stopPropagation()}>
        <img src={src} alt={alt} />
        {alt && <figcaption>{alt}</figcaption>}
      </figure>
      <button ref={closeBtn} type="button" className="lb-close" onClick={close} aria-label="Close photo">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      {shot.group.length > 1 && (
        <>
          <button type="button" className="lb-nav lb-prev" onClick={(e) => { e.stopPropagation(); step(-1) }} aria-label="Previous photo">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" className="lb-nav lb-next" onClick={(e) => { e.stopPropagation(); step(1) }} aria-label="Next photo">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
          <p className="lb-count" aria-live="polite">{shot.i + 1} / {shot.group.length}</p>
        </>
      )}
    </div>
  )
}
