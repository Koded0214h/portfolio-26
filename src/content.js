// The single source of truth for the site's content is ./content/data.json.
// Long-form writing can live either in a `body` field in data.json or in
// ./content/writing/<slug>.md — whichever is easier for you to edit.
import data from './content/data.json'

const writingFiles = import.meta.glob('./content/writing/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

export function articleBody(article) {
  if (!article) return ''
  if (article.body) return article.body
  return writingFiles[`./content/writing/${article.slug}.md`] ?? ''
}

export function readingTime(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 230))
}

const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const fmtMonth = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' })

export function formatDate(iso) {
  if (!iso) return ''
  if (/^\d{4}$/.test(iso)) return iso
  if (/^\d{4}-\d{2}$/.test(iso)) return formatMonth(iso)
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : fmt.format(d)
}

export function formatMonth(iso) {
  if (!iso) return 'Present'
  if (/^\d{4}$/.test(iso)) return iso
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : fmtMonth.format(d)
}

export const byDateDesc = (a, b) => String(b.date ?? '').localeCompare(String(a.date ?? ''))

// Photos are listed in data.json as their original .jpg/.png; the site loads
// the WebP copies made by scripts/optimize-images.sh. size: 'sm' (480px
// wide), 'md' (960px) or '' (full size, at most 1600px).
export function pic(src, size = '') {
  if (!src || !/^\/.*\.(jpe?g|png)$/i.test(src)) return src
  return src.replace(/\.(jpe?g|png)$/i, size ? `-${size}.webp` : '.webp')
}

export default data
