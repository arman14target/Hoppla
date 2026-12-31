<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Hoppla agent rules

Hoppla is a gamified German-learning web app for English speakers. Follow these rules on every change.

## Frontend only

- This repo is the Next.js frontend. Do not add a backend, API routes, database, ORM, or server persistence.
- Leave data access behind `lib/api/` so a backend can plug in later.
- A later pairing may be this frontend talking to a Node API (NestJS or similar) with Postgres. Do not implement that until a backend is chosen.

## Stack

- Next.js App Router, TypeScript, React.
- Tailwind CSS for layout and utilities.
- SCSS modules for component styles.
- Use both. Do not replace SCSS modules with Tailwind-only components, or the reverse.

## Component structure

- Every UI component lives in its own folder under `components/`.
- Each folder contains the component file, a matching SCSS module, and a barrel `index.ts`.
- Example: `components/Button/Button.tsx`, `components/Button/Button.module.scss`, `components/Button/index.ts`.
- Pages and layouts compose components. Do not dump UI markup or component styles into `app/` pages.
- Keep components separated and modular. One component, one folder.

## Out of scope until asked

- No tests.
- No Docker.
- No extra local setup beyond `npm install` and `npm run dev`.
- Do not invent a full curriculum. Figma and product details come later.
