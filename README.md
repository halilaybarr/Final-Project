# News Explorer

A fast, editorial full-stack news aggregator built with **React 18**, **Vite**, and a zero-dependency **Netlify serverless `/api/news` proxy**, paired with a production-hardened Express 5 + MongoDB REST API.

**[Live Demo →](https://visionary-semifreddo-188112.netlify.app/)** · **[Backend API Repo →](https://github.com/halilaybarr/news-explorer-api)** · **[Portfolio / SE Playground →](https://integration-demo-dun.vercel.app/)**

---

## Highlights

- **Serverless `/api/news` Proxy (Zero Client Secrets):** `netlify/functions/news.js` aggregates live global editorial feeds (The Guardian, WIRED, The New York Times, BBC News, TechCrunch, NPR, Spaceflight News, and Google News) with optional server-side `NEWS_API_KEY` support and CDN edge caching (`s-maxage=300`, `stale-while-revalidate=600`). The same handler mounts directly inside `vite.config.js` for seamless local dev parity.
- **Quick-Read Article Drawer:** Slide-over editorial reader with bookmark toggle, copy-link, Prev/Next navigation, and `Escape` / Arrow-key keyboard shortcuts.
- **Search, Filters & Shareable URLs:** Syncs queries to shareable `/?q=` URLs with persistent recent-search chips, date-range pills (`Any time`, `24h`, `7 days`, `30 days`), publisher source filtering, and Top / Newest / Oldest sorting.
- **Saved Reading List & Undo Toasts:** Sign in via accessible modals to save articles, filter saved reading lists by keyword chips, and recover accidental removals with Undo toast notifications.
- **Theme & Accessibility:** System-aware Light/Dark mode with a zero-flash initialization script, WCAG AA contrast, responsive mobile-first layout, and ESLint (`eslint-plugin-jsx-a11y`) enforcement.

---

## Architecture

```text
Browser (React 18 + Vite SPA)
  │
  ├── GET /api/news?q=... ──▶ Netlify Function (netlify/functions/news.js)
  │                             ├── Optional server-side NewsAPI lookup (NEWS_API_KEY)
  │                             ├── Zero-key live global RSS / editorial feed aggregation
  │                             └── CDN edge caching (5m s-maxage, 10m SWR)
  │
  └── Companion REST API ────▶ news-explorer-api (Node.js · Express 5 · MongoDB · JWT · OpenAPI)
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, React Router 6, Vite, CSS3 (custom properties, Grid/Flexbox, Light/Dark themes) |
| **Serverless Proxy** | Netlify Functions (zero-dependency Node.js ES module), Vite dev middleware parity |
| **Companion Backend** | [news-explorer-api](https://github.com/halilaybarr/news-explorer-api) — Node.js, Express 5, MongoDB, JWT + `bcryptjs`, OpenAPI 3.0 / Swagger, Docker Compose, Jest + Supertest, GitHub Actions CI |
| **Code Quality** | ESLint 9 flat config (`react`, `react-hooks`, `jsx-a11y`, `import`) |
| **Deployment** | Netlify (`netlify.toml` SPA fallback + `/api/news` function routing) |

---

## Running Locally

Requires **Node.js 18+**. Works out of the box with zero API keys required.

```bash
# 1. Clone and install
git clone https://github.com/halilaybarr/Final-Project.git
cd Final-Project
npm install

# 2. (Optional) Configure NewsAPI key for server-side NewsAPI enrichment
cp .env.example .env

# 3. Start local dev server (includes /api/news middleware parity)
npm run dev
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server with local `/api/news` handler |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint with `--max-warnings 0` |
| `npm run lint:fix` | Auto-fix lint issues |

---

## Environment Variables

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NEWS_API_KEY` | No | Optional server-side NewsAPI key (set in Netlify Site Configuration — never prefixed with `VITE_`). When omitted, `/api/news` automatically serves live headlines from global editorial feeds. |

---

## Project Structure

```text
├── netlify/functions/news.js   # Zero-dependency serverless /api/news aggregator & cache
├── netlify.toml                # Build, Functions, /api/news redirect, and SPA fallback
├── vite.config.js              # Vite config + local /api/news dev middleware
└── src/
    ├── components/             # ArticleDrawer, SearchForm, NewsCard, SavedNews, Modals, Toast
    ├── utils/                  # API client, saved articles persistence, auth, demo fallback
    └── assets/                 # Optimized media & SVG icons
```

---

## Author

**Halil Aybar** — Solutions Engineer & Full-Stack Developer  
[SE Playground](https://integration-demo-dun.vercel.app/) · [Resume](https://integration-demo-dun.vercel.app/resume) · [LinkedIn](https://www.linkedin.com/in/halil-aybar) · [GitHub](https://github.com/halilaybarr)
