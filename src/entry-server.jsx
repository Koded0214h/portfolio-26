// Build-time rendering: scripts/prerender.mjs calls render() for every page
// so each one ships as real HTML (content, title, description, link-preview
// tags and structured data) before any JavaScript runs.
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App.jsx'

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  )
}

export { pages, stubPages, seoFor, headTags, SITE, abs } from './seo.js'
