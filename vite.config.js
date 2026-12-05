import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `npm run build` also renders every page to HTML afterwards
// (scripts/prerender.mjs); the site's address and per-page SEO live in
// src/seo.js.
export default defineConfig({
  plugins: [react()],
  // lets a Cloudflare quick tunnel reach the dev server (for phone testing)
  server: { allowedHosts: ['.trycloudflare.com'] },
  preview: { allowedHosts: ['.trycloudflare.com'] },
})
