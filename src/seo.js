// Search and link-preview details for every page: title, description,
// canonical address, social image and structured data (JSON-LD).
//
// scripts/prerender.mjs writes these into each page's HTML at build time,
// so search engines and WhatsApp/X/LinkedIn see them without running any
// JavaScript. Layout.jsx applies the same values when you navigate inside
// the site.
import data from './content/data.json'
import { articleBody } from './content.js'

// The site's one canonical address. Every canonical URL, og:url and
// structured-data id is built from this, whichever domain serves the page.
export const SITE = {
  url: 'https://koded.kodedlabs.com',
  name: 'Koded',
  fullName: 'Raufu Abdulrahman',
  tagline: 'I think a lot and code just as much.',
  description:
    'Software engineer working across backend systems, developer infrastructure and products, with interests in technical writing, psychology, philosophy and other ideas.',
  twitter: '@coder0214h',
  image: { path: '/og-preview.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: 'Koded walking past green stadium seats beside the line: i think a lot and code just as much.' },
  locale: 'en_NG',
}

export const abs = (path) => SITE.url + (path === '/' ? '/' : path)

// Profiles that are verifiably the same person (each links back to the
// others or to this site); used as the Person's sameAs.
const PROFILES = data.site.socials.filter((s) => /^https:/.test(s.url)).map((s) => s.url)

const PERSON_ID = `${SITE.url}/#person`
const WEBSITE_ID = `${SITE.url}/#website`

const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: SITE.fullName,
  alternateName: SITE.name,
  url: abs('/'),
  description: SITE.description,
  image: abs('/hero.jpg'),
  jobTitle: 'Software Engineer',
  address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
  sameAs: PROFILES,
}

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: abs('/'),
  name: SITE.name,
  alternateName: `${SITE.name} (${SITE.fullName})`,
  description: SITE.description,
  inLanguage: 'en',
  author: { '@id': PERSON_ID },
  publisher: { '@id': PERSON_ID },
}

// The fixed pages. kind sets the schema.org type of the page itself.
const STATIC = {
  '/': {
    title: `${SITE.name} (${SITE.fullName}) — Software Engineer & Writer`,
    description: SITE.description,
  },
  '/about': {
    title: `About ${SITE.name} — ${SITE.fullName}`,
    description:
      'Raufu Abdulrahman, known as Koded: a software engineer in Lagos. How I started coding at nine, how I work, teaching and community, and what I think about.',
    kind: 'ProfilePage',
    ogType: 'profile',
  },
  '/projects': {
    title: 'Projects — Koded',
    description:
      'Things I built because I wanted them to exist: a deployment CLI, a cluster-wide rate limiter, drug traceability, a language model and more, with case studies.',
    kind: 'CollectionPage',
  },
  '/work': {
    title: 'Professional Work — Koded',
    description:
      'Engineering I did with teams and for clients: faster uploads for home health platforms, payments and settlement, fraud detection, voice OTP and AI agents.',
    kind: 'CollectionPage',
  },
  '/experience': {
    title: 'Experience — Koded',
    description:
      "Where I've worked, newest first: Cavista Technologies, GTCO Squad, Skurel and PLUG'D, with what I built and owned in each role.",
  },
  '/skills': {
    title: 'Technical Skills — Koded',
    description:
      'The languages, frameworks and infrastructure I work with, each linked to the projects and work where I actually used it. No percentage bars.',
  },
  '/writing': {
    title: 'Writing & Ideas — Koded',
    description:
      'Technical writing, essays and notes on systems, psychology, philosophy and basketball, from collision-resistant naming to how the internet pays.',
    kind: 'CollectionPage',
  },
  '/playground': {
    title: 'Tools & Experiments — Koded',
    description:
      "Tools, games and experiments that didn't need to be products, including Fog of War, Antlers, Settle and the koded CLI. Some run right in the page.",
    kind: 'CollectionPage',
  },
  '/archive': {
    title: 'Archive — Koded',
    description:
      'Not a tracker: a record of the books, films and ideas I read, watched and kept thinking about afterwards.',
    kind: 'CollectionPage',
  },
  '/speaking': {
    title: 'Speaking & Community — Koded',
    description:
      'Talks, workshops and teaching: GDG on Campus UNILAG, Build with Paystack at ECX, FastAPI at AWAKE 7.0, and the communities I show up for.',
    kind: 'CollectionPage',
  },
  '/achievements': {
    title: 'Achievements & Recognition — Koded',
    description:
      'Hackathons, awards, scholarships and milestones, including Techbro of the Year 2026 at UNILAG and the Harvard Health Hackathon, with evidence where there is some.',
    kind: 'CollectionPage',
  },
  '/contact': {
    title: 'Résumé & Contact — Koded',
    description:
      'Read my résumé or get in touch by email, WhatsApp, GitHub, LinkedIn, X or dev.to. Email is the fastest way to reach me.',
    kind: 'ContactPage',
  },
}

const NOT_FOUND = {
  title: 'Page not found — Koded',
  description: "This page doesn't exist. Head back to the home page for projects, writing and more.",
  robots: 'noindex, follow',
}

// Descriptions should fit a search result: cut at a word near 160 chars.
const clip = (s = '', n = 160) => {
  const t = s.replace(/\s+/g, ' ').trim()
  if (t.length <= n) return t
  return t.slice(0, t.lastIndexOf(' ', n - 1)).replace(/[,;:.\s]+$/, '') + '…'
}

const imageFor = (src, alt) =>
  src && /\.(jpe?g|png)$/i.test(src) ? { path: src, alt } : SITE.image

const pageNode = (path, s, kind = 'WebPage', extra = {}) => ({
  '@type': kind,
  '@id': `${abs(path)}#webpage`,
  url: abs(path),
  name: s.title,
  description: s.description,
  inLanguage: 'en',
  isPartOf: { '@id': WEBSITE_ID },
  ...extra,
})

// Every indexable page, in sitemap order.
export function pages() {
  return [
    ...Object.keys(STATIC),
    ...data.projects.map((p) => `/projects/${p.slug}`),
    // Articles only count as pages here when the text is on this site; the
    // ones published on dev.to are linked there directly.
    ...data.writing.filter((w) => articleBody(w)).map((w) => `/writing/${w.slug}`),
  ]
}

// Pages that exist but shouldn't be indexed: stand-ins for articles that
// live on dev.to (they only link out to the original).
export function stubPages() {
  return data.writing.filter((w) => !articleBody(w)).map((w) => `/writing/${w.slug}`)
}

export function seoFor(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  let s
  let graph

  if (STATIC[path]) {
    s = { ...STATIC[path] }
    const kind = s.kind ?? 'WebPage'
    if (path === '/') {
      graph = [website, person, pageNode(path, s, 'WebPage', { about: { '@id': PERSON_ID } })]
    } else if (kind === 'ProfilePage') {
      graph = [website, person, pageNode(path, s, kind, { mainEntity: { '@id': PERSON_ID } })]
    } else if (path === '/writing') {
      // the articles listed on the page, where they're published
      const posts = [...data.writing].sort((a, b) => String(b.date).localeCompare(String(a.date))).map((w) => ({
        '@type': 'BlogPosting',
        headline: w.title,
        description: w.summary,
        datePublished: w.date,
        url: articleBody(w) ? abs(`/writing/${w.slug}`) : w.url,
        author: { '@id': PERSON_ID },
      }))
      graph = [website, person, pageNode(path, s, kind, { hasPart: posts })]
    } else {
      graph = [website, person, pageNode(path, s, kind)]
    }
  } else if (path.startsWith('/projects/')) {
    const p = data.projects.find((q) => `/projects/${q.slug}` === path)
    if (p) {
      s = {
        title: `${p.title} — Koded`,
        description: clip(`${p.kind}. ${p.summary}`),
        image: imageFor(p.image, `${p.title}: ${p.kind}`),
      }
      // The project itself: source code when there's a public repository,
      // otherwise a creative work. Only what the page shows.
      const work = {
        '@type': p.links?.code ? 'SoftwareSourceCode' : 'CreativeWork',
        '@id': `${abs(path)}#project`,
        name: p.title,
        description: p.summary,
        url: abs(path),
        author: { '@id': PERSON_ID },
        ...(p.year && { dateCreated: String(p.year) }),
        ...(p.stack?.length && { keywords: p.stack.join(', ') }),
        ...(p.links?.code && { codeRepository: p.links.code }),
        ...(p.links?.live && { sameAs: p.links.live }),
        ...(p.image && { image: abs(p.image) }),
      }
      graph = [website, person, pageNode(path, s, 'WebPage', { mainEntity: { '@id': work['@id'] } }), work]
    }
  } else if (path.startsWith('/writing/')) {
    const w = data.writing.find((q) => `/writing/${q.slug}` === path)
    if (w) {
      const local = Boolean(articleBody(w))
      s = {
        title: `${w.title} — Koded`,
        description: clip(w.summary),
        ogType: 'article',
        published: w.date,
      }
      if (local) {
        const post = {
          '@type': 'BlogPosting',
          '@id': `${abs(path)}#article`,
          headline: w.title,
          description: w.summary,
          datePublished: w.date,
          url: abs(path),
          mainEntityOfPage: { '@id': `${abs(path)}#webpage` },
          author: { '@id': PERSON_ID },
          publisher: { '@id': PERSON_ID },
          inLanguage: 'en',
        }
        graph = [website, person, pageNode(path, s), post]
      } else {
        // a stand-in that links to dev.to: kept out of search
        s.robots = 'noindex, follow'
      }
    }
  }

  if (!s) return { ...NOT_FOUND, path, notFound: true, image: SITE.image, canonical: null, jsonld: null }
  return {
    ogType: 'website',
    ...s,
    path,
    image: s.image ?? SITE.image,
    canonical: s.robots ? null : abs(path),
    jsonld: graph ? { '@context': 'https://schema.org', '@graph': graph } : null,
  }
}

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// The <head> tags for a page, as an HTML string (used at build time).
export function headTags(s) {
  const img = s.image
  const imgUrl = abs(img.path)
  const url = s.canonical
  const t = [
    `<title>${esc(s.title)}</title>`,
    `<meta name="description" content="${esc(s.description)}" />`,
    s.robots ? `<meta name="robots" content="${s.robots}" />` : `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    url && `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta property="og:type" content="${s.ogType}" />`,
    `<meta property="og:title" content="${esc(s.title)}" />`,
    `<meta property="og:description" content="${esc(s.description)}" />`,
    url && `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${imgUrl}" />`,
    `<meta property="og:image:secure_url" content="${imgUrl}" />`,
    img.type && `<meta property="og:image:type" content="${img.type}" />`,
    img.width && `<meta property="og:image:width" content="${img.width}" />`,
    img.height && `<meta property="og:image:height" content="${img.height}" />`,
    `<meta property="og:image:alt" content="${esc(img.alt)}" />`,
    s.ogType === 'profile' && `<meta property="profile:first_name" content="Raufu" />`,
    s.ogType === 'profile' && `<meta property="profile:last_name" content="Abdulrahman" />`,
    s.ogType === 'profile' && `<meta property="profile:username" content="koded" />`,
    s.ogType === 'article' && s.published && `<meta property="article:published_time" content="${s.published}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="${SITE.twitter}" />`,
    `<meta name="twitter:creator" content="${SITE.twitter}" />`,
    `<meta name="twitter:title" content="${esc(s.title)}" />`,
    `<meta name="twitter:description" content="${esc(s.description)}" />`,
    `<meta name="twitter:image" content="${imgUrl}" />`,
    `<meta name="twitter:image:alt" content="${esc(img.alt)}" />`,
    s.jsonld && `<script type="application/ld+json">${JSON.stringify(s.jsonld).replace(/</g, '\\u003c')}</script>`,
  ]
  return t.filter(Boolean).join('\n    ')
}
