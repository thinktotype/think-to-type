# Think to Type

An open-source tactical touch-typing platform featuring structured finger-placement lessons, interactive stories, retro typing arcade mini-games, and real-time WPM velocity telemetry.

## Features

- **Typing Practice & Live Telemetry (`/practice`, `/results`)**
  - Configurable timers (`15s`, `30s`, `60s`, `120s`, or custom), punctuation/number toggles, and programming snippet modes (**English**, **JavaScript**, **Python**, **HTML**).
  - Second-by-second interactive SVG velocity chart tracking **Net WPM**, **Raw Speed**, **Burst**, and **Errors**.
- **Guided Typing Academy & Stories (`/learn`)**
  - Progressive touch-typing curriculum from home-row anchors (`F` & `J`) through upper/bottom rows, number row, N-grams, and developer syntax.
  - Real-time on-screen mechanical keyboard highlighting target keys, plus interactive story chapters and a visual progress tracker.
- **Retro Typing Arcade (`/games`)**
  - Five playable mini-games with synthesized Web Audio FX: **Typing Ninja**, **Word Race**, **Asteroid Defense**, **Word Puzzle**, and **Number Matrix**.
- **Operative Profile & Leaderboard (`/profile`, `/leaderboard`)**
  - OAuth login (Google & GitHub), claimable public usernames, verified leaderboard standings, achievement badges, and a key-error heatmap.

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Database / ORM:** Prisma (SQLite for local development)
- **Testing & Quality:** Vitest, ESLint, TypeScript (`tsc --noEmit`)

## Project Structure

```text
src/
├── app/              # Next.js App Router pages and API routes
├── components/       # Shared UI components (Navbar, Footer, etc.)
├── content/          # Lessons, interactive stories, and word/code snippet packs
├── lib/              # Auth, session, typing verification, and sound utilities
└── modules/arcade/   # Playable arcade mini-games and game registry
tests/                # Unit and security tests
```

## Local Development

```bash
npm install
npx prisma generate
cp .dev.vars.example .dev.vars   # PowerShell: Copy-Item .dev.vars.example .dev.vars
npm run dev
```

Open `http://localhost:3000` in your browser. All typing practice, lessons, stories, and arcade mini-games work locally without external OAuth credentials.

## Verification

```bash
npm run typecheck
npm run lint
npm test
```

## Contributing & Security

- Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines and workflow.
- To report a security vulnerability privately, see [SECURITY.md](SECURITY.md).
- Licensed under the [MIT License](LICENSE).
