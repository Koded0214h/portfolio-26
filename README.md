# portfolio-26

my basketball theme'd portfolio

Personal website. Vite + React. See `PRD.md` for the brief.

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Editing content

Almost everything lives in **`src/content/data.json`**:

| Key | What it drives |
|---|---|
| `site` | Name, tagline, email, socials (`icon`: email, github, linkedin, x), résumé path |
| `site.hero` | Hero photo, the two title `lines` (every lowercase i gets a basketball dot), and `intro` — wrap phrases in `==double equals==` to underline them in orange |
| `now` | "Currently" on the homepage |
| `about` | About page sections (markdown allowed) and timeline |
| `projects` | Projects page + case studies at `/projects/<slug>`. `featured: true` puts it on the homepage. Set `image` to use a picture instead of the generated stack diagram |
| `work` | Work page |
| `experience` | Experience page (`end: ""` means present) |
| `skills` | Skills page. `usedIn` takes project or work slugs and links to them |
| `writing` | Article metadata. The body goes in `src/content/writing/<slug>.md`, or in a `body` field |
| `playground` | Playground. Use `url` to link out, `embed` to iframe something, or `builtin` for a React component registered in `src/pages/Archive.jsx`. `home: false` keeps it off the homepage; `direct: true` makes its homepage card open `url` instead of the playground |
| `archive` | `books`, `screen`, `interests` |
| `speaking`, `achievements` | Ledgers grouped by year |

Photos go in `public/` as .jpg or .png and are listed in data.json by that path. After adding or replacing one, run `./scripts/optimize-images.sh` (needs `cwebp`): it makes the smaller WebP copies the site actually loads. Static files (résumé PDF, project images) go in `public/` — e.g. `public/Raufu-Abdulrahman-Resume.pdf` is served at `/Raufu-Abdulrahman-Resume.pdf` (set in `site.resume`).

Top-nav sections live in `src/nav.js`.

## Deploying

Deployed on Vercel with the settings in `vercel.json`. Every page is a real HTML file, so no catch-all rewrite is needed: unknown addresses get `404.html` with a 404 status. Don't add a rewrite to `index.html`, or missing pages would return 200.

## SEO and link previews

`npm run build` builds the site, then renders every page to its own HTML file
(`scripts/prerender.mjs`), so search engines and WhatsApp/X/LinkedIn see each
page's real content and tags without running JavaScript. It also writes
`sitemap.xml`, `robots.txt` and `404.html`.

- **`src/seo.js`** holds the canonical address (`SITE.url`), every page's title
  and description, and the structured data. New projects and articles in
  `data.json` get their pages, tags and sitemap entries automatically.
- **`vercel.json`** sets clean URLs (`/projects`, no `.html`, no trailing
  slash), redirects from the old site's addresses, and asset caching.
- Articles published on dev.to keep a small stand-in page here marked
  `noindex`; an article whose text lives in this repo becomes a full,
  indexed page with BlogPosting data.
