// Runs after `vite build` (see package.json). Renders every page of the site
// to static HTML in dist/ with its own <head> (title, description, canonical,
// link-preview tags, structured data), so crawlers and link-preview bots get
// the real page without running JavaScript. Also writes sitemap.xml,
// robots.txt and 404.html.
//
//   dist/index.html            /
//   dist/projects.html         /projects    (vercel.json: cleanUrls)
//   dist/projects/ship.html    /projects/ship
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssr = join(root, '.ssr')

const { render, pages, stubPages, seoFor, headTags, SITE, abs } = await import(pathToFileURL(join(ssr, 'entry-server.js')).href)

const template = readFileSync(join(dist, 'index.html'), 'utf8')
if (!template.includes('<!--seo-head-->') || !template.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html is missing the <!--seo-head--> or #root markers')
}
const HERO_PRELOAD = /\s*<link rel="preload" as="image"[^>]*hero[^>]*>/

// React warns about useLayoutEffect when rendering on the server; harmless.
const warn = console.error
console.error = (...a) => (String(a[0]).includes('useLayoutEffect') ? undefined : warn(...a))

function page(path) {
  const seo = seoFor(path)
  const body = render(path)
  let html = template
    .replace(/<!--seo-head-->[\s\S]*?<!--\/seo-head-->/, headTags(seo))
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  // only the home page shows the hero photo; don't make other pages fetch it
  if (path !== '/') html = html.replace(HERO_PRELOAD, '')
  return { html, seo }
}

function write(file, html) {
  const out = join(dist, file)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, html)
}

const fileFor = (path) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`)

const indexable = pages()
const seen = new Map()
for (const path of [...indexable, ...stubPages()]) {
  const { html, seo } = page(path)
  if (seo.notFound) throw new Error(`${path} rendered as not found`)
  if (seen.has(seo.title)) throw new Error(`duplicate title "${seo.title}" on ${path} and ${seen.get(seo.title)}`)
  seen.set(seo.title, path)
  write(fileFor(path), html)
}

// 404: any address that isn't a page (Vercel serves it with status 404)
write('404.html', page('/404').html)

// sitemap: canonical, indexable pages only. lastmod only where the content
// carries a real date (articles hosted here); other pages omit it rather
// than guess.
const lastmod = (path) => seoFor(path).published
const urls = indexable.map((path) => {
  const lm = lastmod(path)
  return `  <url>\n    <loc>${abs(path)}</loc>${lm ? `\n    <lastmod>${lm}</lastmod>` : ''}\n  </url>`
})
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
)

write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`)

rmSync(ssr, { recursive: true, force: true })
console.log(`prerendered ${seen.size} pages + 404; sitemap has ${indexable.length} URLs`)
