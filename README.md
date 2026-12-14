# CareerBridge AI

An original career and recruitment platform starter. This repository begins with the product landing page and a clean Next.js foundation. It is not copied from a tutorial project.

## Tech stack
- Next.js App Router + React + TypeScript
- Tailwind CSS v4
- Lucide icons
- Planned next: PostgreSQL, Drizzle ORM, pgvector, Redis/BullMQ, secure file storage, AI services, Docker and automated tests.

## Run locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Current status
The landing page is a frontend prototype. Login, database, AI analysis, job search, matching and recruiter workflows are not connected yet. The dashboard illustration uses sample display data only.

## Product principles
- AI assists candidates and recruiters; it does not make final hiring decisions.
- Candidate documents and AI retrieval must be protected by ownership-based access checks.
- Matching should explain its evidence and never be presented as a guaranteed hiring outcome.
- Build as a modular monolith first; add services only when a real need appears.
