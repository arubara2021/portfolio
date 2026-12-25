# Arun Kumar — Portfolio

Personal portfolio and engineering blog built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Motion**.

The site showcases nine AI and software systems centered on one thesis: *model confidence is not evidence*. It pairs an editorial typography system with an adaptive desktop/mobile interface, custom GPU-accelerated SVG animations, a zero-loader choreographed entrance, and a pure optical Liquid Glass navigation dock.

---

## Features

- **Adaptive Desktop & Mobile Architecture** — Dedicated layouts and interaction patterns tailored for desktop and touch viewports under `src/components/landing/`, `src/components/mobile/`, and `src/components/adaptive/`.
- **Interactive Hero Console (`MobileCinemaStage`)** — Live switchable visual stage (*Portrait*, *Memory*, *Verify*) with horizontal swipe switching on mobile, quiet native pill controls, and deterministic seed regeneration.
- **Topographic Flow Contours** — Lightweight, GPU-composited SVG contour atmosphere (`CinematicAtmosphere`) with a zero-loader entrance and `prefers-reduced-motion` support.
- **Pure Optical Liquid Glass Navigation** — Floating bottom dock (`LandingDock` / `MobileCommandPill`) using SVG `<LiquidGlassFilter>` refraction with low-blur transparent glass in both dark and light modes.
- **Case Study Archive** — Nine documented projects with architecture diagrams, decision logs, verification flows, stack tags, and evidence summaries.
- **Markdown Engineering Blog & Admin CMS** — GFM Markdown rendering with syntax highlighting (`react-markdown`, `remark-gfm`, `rehype-highlight`), backed by pluggable **Neon PostgreSQL** or local **file** storage, plus a session-protected `/admin` interface.
- **Theme System** — Obsidian dark default and warm paper light mode anchored by copper accents, with CSS design tokens defined in `src/app/styles/tokens.css`.
- **SEO & Metadata** — Dynamic `sitemap.ts`, `robots.ts`, Open Graph assets, and custom `icon.svg`.

---

## Featured Systems

| # | System | Category | Summary | Source |
|---|--------|----------|---------|--------|
| 01 | **ContextOS** | Memory systems | Persistent, decaying memory layer for AI assistants using CockroachDB (`VECTOR(1024)` + relational + graph edges) and a 20-memory forgetting cap. | [GitHub](https://github.com/arubara2021/contextos) · [Live](https://contextos-frontend.vercel.app/) |
| 02 | **CodeGuardian** | Verification systems | Autonomous code-refactoring agent with Rust CPG blast-radius analysis, Bubblewrap sandboxing, deterministic veto gates, and SHA-256 hash-chained audit logs (2,081 passing tests). | [GitHub](https://github.com/arubara2021/CodeGuardian) |
| 03 | **Athena** | Research agents | Autonomous research and curriculum agent built on a deterministic lower pipeline, SQLite FTS5 + vector retrieval, and explicit corpus-based refusal. | [GitHub](https://github.com/arubara2021/Athena) |
| 04 | **RAG Engineering Playbook** | Reference architecture | Nine-stage production blueprint covering ingestion, hybrid BM25/SPLADE + dense retrieval with RRF, cross-encoder reranking, claim-level NLI verification, and canary rollback. | [GitHub](https://github.com/arubara2021/rag-engineering-playbook) |
| 05 | **CivicResolve** | Civic systems | Forensic civic grievance platform with a six-link evidence chain and an append-only, hash-chained Civic Asset Passport. | [GitHub](https://github.com/arubara2021/civicresolve) |
| 06 | **Faultline** | Reliability systems | SRE dependency mapping platform using Aurora PostgreSQL Serverless v2, RDS Proxy, BFS revenue blast-radius traversal, and AWS Bedrock root-cause summaries. | [GitHub](https://github.com/arubara2021/Faultline) |
| 07 | **Clarity** | Local-first tools | In-browser concept decoder built with PDF.js, IndexedDB (Dexie), SSRF-guarded URL extraction, React Flow, and Dagre. | [GitHub](https://github.com/arubara2021/clarity-concept-decoder) |
| 08 | **tamil2braille** | Accessibility systems | Bounded-memory Tamil Unicode to embosser-ready BRF streaming converter via Liblouis C and FastAPI (16.02 s, `< 200 MB` peak RAM on a 10,536-page PDF). | [GitHub](https://github.com/arubara2021/tamil2braille) |
| 09 | **Verity** | Agent infrastructure | Rust transactional consistency runtime and governed MCP gateway: optimistic multi-key commits, a transactional outbox, OAuth 2.1, and an append-only SHA-256 hash-chained decision ledger. | [GitHub](https://github.com/arubara2021/verity) |

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Framework | Next.js `16.5.2` (App Router, Turbopack), React `19.3.1`, TypeScript `^5` |
| Styling | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), CSS custom properties |
| Animation & UI | Motion `^15.0.3`, Lucide React `^1.93.0`, custom SVG shaders/filters |
| Blog & Content | `react-markdown`, `remark-gfm`, `rehype-highlight` |
| Data Storage | `@neondatabase/serverless` (PostgreSQL) or local file storage |
| Tooling | ESLint `^10` (`eslint-config-next`), Playwright Core `^1.66.0` (verification scripts) |

---

## Project Structure

```text
.
├── public/                 # Static assets and generated OG images
├── scripts/                # Visual, hydration, overflow, and acceptance check scripts
├── src/
│   ├── app/
│   │   ├── (site)/         # Public routes: /, /about, /blog, /portfolio, /projects
│   │   ├── admin/          # Protected blog management routes
│   │   ├── blog/           # Blog route handlers/assets
│   │   ├── styles/         # Design tokens, landing, cinema, and mobile stylesheets
│   │   ├── layout.tsx      # Root layout, fonts, and theme bootstrapping
│   │   ├── robots.ts       # Robots.txt generator
│   │   └── sitemap.ts      # XML sitemap generator
│   ├── components/
│   │   ├── adaptive/       # Viewport-adaptive wrappers
│   │   ├── admin/          # Admin dashboard components
│   │   ├── blog/           # Blog listing and Markdown article views
│   │   ├── icons/          # Custom SVG and social icons
│   │   ├── landing/        # Desktop hero, dock, and landing sections
│   │   ├── mobile/         # Mobile landing, work deck, cinema stage, and shell
│   │   ├── motion/         # Topographic atmosphere and motion primitives
│   │   ├── projects/       # Project archive, case study layouts, and diagrams
│   │   ├── sections/       # Shared page sections
│   │   ├── site/           # Shared chrome and navigation helpers
│   │   └── ui/             # Reusable controls (e.g., CopyEmailButton, LiquidGlassFilter)
│   ├── content/
│   │   ├── landing.ts      # Landing page copy and selected work mapping
│   │   ├── site.ts         # Site metadata, nav items, socials, and focus areas
│   │   └── work.ts         # Full case study data for all 9 systems
│   └── lib/
│       ├── auth.ts         # Admin session authentication helpers
│       ├── blog/           # Pluggable file / Neon PostgreSQL blog storage
│       └── mobile/         # Motion presets and hydration-safe hooks
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (matching `@types/node: ^20`)
- **npm** (or your preferred Node package manager)

### Installation

```bash
cd portfolio
npm install
```

### Environment Variables

Create a `.env.local` file based on `.env.example`. The application reads the following variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical base URL for metadata and sitemap generation (defaults to `http://localhost:3000`). |
| `BLOG_STORAGE` | Optional | Storage backend for blog posts: `"file"` or `"neon"`. Automatically selects Neon when `DATABASE_URL` is set. |
| `DATABASE_URL` | When using Neon | Neon PostgreSQL connection string for blog persistence. |
| `ADMIN_PASSWORD` | For `/admin` | Password used to authenticate admin access. |
| `ADMIN_SESSION_SECRET` | For `/admin` | Secret used to sign admin session cookies. |

> **Note:** Never commit `.env.local` or secrets to version control.

### Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Starts the development server on `0.0.0.0:3000` (accessible from phones/tablets on local Wi-Fi via `allowedDevOrigins` in `next.config.ts`). |
| `npm run build` | Builds the production bundle with Next.js. |
| `npm run start` | Runs the compiled production server. |
| `npm run lint` | Runs ESLint across the repository. |
| `npx tsc --noEmit` | Runs strict TypeScript typechecking without emitting files. |

---

## Deployment

The project is ready for deployment on **Vercel** or any Node.js host supporting Next.js 16:

1. Set `NEXT_PUBLIC_SITE_URL` to your production domain.
2. For persistent blog posts in production, set `BLOG_STORAGE=neon` and configure `DATABASE_URL` with a Neon PostgreSQL database.
3. Configure `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` if using the `/admin` editor.
4. Run `npm run build` as the build command.

---

## Contact

**Arun Kumar** — AI Systems Engineer  
Integrated BSc + MSc in Software Engineering · Graduating June 2027  
Based in India · Open to International Relocation & Remote Roles

- **Email:** [arun0xyz@gmail.com](mailto:arun0xyz@gmail.com)
- **GitHub:** [github.com/arubara2021](https://github.com/arubara2021)
- **LinkedIn:** [linkedin.com/in/arun-kumar-4693a6270](https://www.linkedin.com/in/arun-kumar-4693a6270)
- **X:** [@AruBaraa](https://x.com/AruBaraa)
- **Devpost:** [devpost.com/arubara2021](https://devpost.com/arubara2021)
