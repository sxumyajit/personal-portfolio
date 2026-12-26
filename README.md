# Personal Developer Portfolio

A dark, minimalist developer portfolio built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS v4**.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Customize Everything in One File

Open **`src/data/portfolio.ts`** to personalize the entire site:

- **`profile`** — your name, monogram, role, headline, bio, location, timezone (powers the live local clock), availability badge, metrics, and social links.
- **`projects`** — featured work, category tags (`Full-Stack`, `Systems`, `Open Source`, `AI / Tools`), impact metrics, tech stack, and full case-study modal content.
- **`skillGroups`** — grouped technologies with `Core`, `Proficient`, and `Familiar` indicators.
- **`experience`** — career timeline entries with achievements and technologies used.
- **`github`** — your GitHub username, contribution heatmap years, language breakdown, and pinned repositories.

### Optional: Live GitHub Sync

In `src/data/portfolio.ts`, update `github.username` to your real handle and set:

```ts
enableLiveFetch: true,
```

The contributions heatmap and pinned repos will fetch live public data in the browser and automatically fall back to the local seeded dataset if offline or rate-limited.
