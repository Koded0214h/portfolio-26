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
| `playground` | Playground. Use `url` to link out, `embed` to iframe something, or `builtin` for a React component registered in `src/pages/Archive.jsx` |
| `archive` | `books`, `screen`, `interests` |
| `speaking`, `achievements` | Ledgers grouped by year |

Photos go in `public/` as .jpg or .png and are listed in data.json by that path. After adding or replacing one, run `./scripts/optimize-images.sh` (needs `cwebp`): it makes the smaller WebP copies the site actually loads. Static files (résumé PDF, project images) go in `public/` — e.g. `public/Raufu-Abdulrahman-Resume.pdf` is served at `/Raufu-Abdulrahman-Resume.pdf` (set in `site.resume`).

Top-nav sections live in `src/nav.js`.

## Deploying

It's a single-page app with client-side routing, so the host must serve `index.html` for unknown paths (Netlify `_redirects`, Vercel rewrites, etc.).
