import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// The site's full address, for link previews (og:image and friends must be
// absolute URLs). In order of preference:
//   1. VITE_SITE_URL, if you set it (in .env or Vercel's environment settings)
//   2. on Vercel: the project's production domain, which Vercel provides at
//      build time and which serves the site on every deploy
//   3. on Vercel previews: that deployment's own address
// The image only has to load from somewhere: a preview shared from any of
// your other domains can still fetch it from this one.
function siteUrl(mode) {
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') }
  const host = env.VITE_SITE_URL || env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL || ''
  if (!host) return ''
  return (/^https?:\/\//.test(host) ? host : `https://${host}`).replace(/\/+$/, '')
}

export default defineConfig(({ mode }) => {
  const url = siteUrl(mode)
  return {
    plugins: [
      react(),
      {
        name: 'site-url',
        transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', url),
      },
    ],
    // lets a Cloudflare quick tunnel reach the dev server (for phone testing)
    server: { allowedHosts: ['.trycloudflare.com'] },
    preview: { allowedHosts: ['.trycloudflare.com'] },
  }
})
