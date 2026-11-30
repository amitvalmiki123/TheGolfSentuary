# Amit Valmiki — Portfolio

A single-page portfolio site for **Amit Valmiki (Max Amit)** — web & app developer, Jaipur.

Hand-written HTML, CSS and JavaScript. **No build step, no dependencies, no framework.** Open
`index.html` and it works.

---

## Pages (hash routes)

| Route | What it is |
| --- | --- |
| `#/home` | Dashboard-style home: intro, live stats, current project, services, featured work, tech marquee, CTA |
| `#/projects` | All 15 projects with category filters + instant search |
| `#/websites` | Client sites grouped into Shopify / WordPress / hand-coded |
| `#/apps` | MaxMusic and Max-BTGamepad, with APK download + source links |
| `#/skills` | Stack by category with honest levels and animated bars |
| `#/about` | Bio, profile card, milestone timeline, services |
| `#/contact` | Copy email, direct links, project-brief form (opens the mail app) |

Extras: dark/light theme (saved in `localStorage`), command palette (`⌘K` / `Ctrl+K` / `/`),
scroll progress bar, cursor spotlight, scroll reveals, count-up stats, mobile drawer nav,
`prefers-reduced-motion` support.

---

## Run locally

```bash
# any static server works
cd portfolio
python3 -m http.server 8080
# open http://localhost:8080
```

Opening `index.html` directly from disk also works — there is no fetch/API call.

---

## Edit the content — one file

Everything you see comes from **`assets/data.js`**:

- `profile` — name, alias, role, location, email, GitHub, tagline, bio paragraphs (HTML allowed)
- `stats` — the four dashboard numbers
- `now` — the “Currently building …” card
- `services` — the four service cards
- `projects` — every project card (title, category, description, tags, repo link, optional demo)
  - **`demo`** — the LIVE url of the project. When set, the card links to the live site
    instead of the source code. Relative paths work too (see `demos/` below).
  - **`demoPass`** — optional store-preview password. Renders a small locked chip on the
    card; clicking it copies the password to the clipboard.
- `apps` — app cards with icon, features and links
- `skills` — groups, levels, scores (bar width), chips
- `timeline` — about-page milestones
- `tools` — the scrolling marquee

Add a project? Copy one object in `projects` and edit it — filters, counts and the command
palette update automatically.

---

## File map

```
portfolio/
├── index.html          # shell: sidebar, topbar, palette, mount point
├── assets/
│   ├── data.js         # ← ALL CONTENT LIVES HERE
│   ├── app.js          # router, views, animation, palette
│   ├── styles.css      # design system + layout + responsive rules
│   └── img/            # MaxMusic icons
├── demos/              # static projects hosted as live demos (air-pen/…)
└── README.md
```

---

## Deploy

**GitHub Pages (this repo, `/portfolio/`):**
Settings → Pages → Source: *Deploy from a branch* → `main` / `/docs` is used by the app, so for the
portfolio use a second option: push this folder to its own repo (recommended) or copy it into
`docs/portfolio/`. All paths inside are relative, so it runs from any sub-path.

**Own repo (cleanest):**

```bash
mkdir amit-portfolio && cp -r portfolio/* amit-portfolio/
cd amit-portfolio && git init && git add . && git commit -m "Portfolio site"
git remote add origin https://github.com/amitvalmiki123/<repo>.git
git push -u origin main
# then: Settings → Pages → Deploy from branch → main / (root)
```

**Netlify:** drag the `portfolio` folder onto <https://app.netlify.com/drop>.

---

## Live demo links

Project cards show **“Try it live”** instead of source code when a `demo` URL exists.
`demos/air-pen/` is a copy of the Air Pen project hosted on this same Pages site, so it
needs no second deployment. For client sites, paste the real store/site URL in `data.js`.

## Things you may want to change

1. **Content** — `assets/data.js` (project descriptions are best-effort from repo names; rewrite them in your own words).
2. **Accent colour** — `--c1`, `--c2`, `--c3` at the top of `styles.css`.
3. **Screenshots** — drop real project screenshots in `assets/img/` and use them in `.thumb`
   instead of the gradient + initials treatment.
4. **CV** — add a PDF and a “Download CV” button in the hero if you want one.
5. **Custom domain** — add a `CNAME` file with the domain and point DNS at GitHub Pages.
