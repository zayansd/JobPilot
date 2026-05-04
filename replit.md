# JobPilot AI Career Assistant

## Overview

Full-featured React Native (Expo) mobile app with AI-powered job search, match scoring, auto cover letter generation, resume analysis, interview prep, application tracker, and profile management.

pnpm workspace monorepo using TypeScript.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Mobile**: Expo (React Native), expo-router, React Query
- **AI**: OpenAI gpt-5-mini via `@workspace/integrations-openai-ai-server`

## Design System

- Primary: #4F46E5 (Indigo), Secondary: #0D9488 (Teal), Tertiary: #7C3AED (Purple)
- Font: Inter (via @expo-google-fonts/inter)
- Style: Intelligent Minimalist
- Dark/Light mode via `useColors()` hook

## Architecture

```
artifacts/
  api-server/       # Express backend (routes: jobs, applications, profiles, AI)
  mobile/           # Expo React Native app
lib/
  db/               # Drizzle schema: jobs, saved_jobs, applications, profiles
  api-spec/         # OpenAPI spec (openapi.yaml)
  api-client-react/ # Generated React Query hooks
  api-zod/          # Generated Zod schemas
  integrations-openai-ai-server/  # OpenAI client for server
```

## Mobile App Screens

- **Onboarding**: Welcome → Career Field → Analysis (auto-redirects after setup)
- **Home Tab**: Dashboard with AI feature shortcuts, application stats, recent jobs
- **Jobs Tab**: Job discovery with search + filter, save/unsave
- **Tracker Tab**: Application tracker with status updates (applied/interview/offer/rejected)
- **Profile Tab**: Edit profile, skills management, AI tool shortcuts
- **Job Detail**: Full job view, AI match score, apply + auto-apply
- **AI Screens**: Auto Apply (cover letter gen), Resume Analyzer, Interview Prep
- **Settings**: Toggle features, reset onboarding

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## DB Tables

- `jobs` — 10 seeded tech jobs (Stripe, OpenAI, Figma, Vercel, etc.)
- `saved_jobs` — user-saved jobs
- `applications` — tracked job applications with status
- `profiles` — user profile (name, title, bio, skills, experience)

## API Routes

- `GET /api/jobs` — paginated jobs with search/filter
- `GET /api/jobs/:id` — single job
- `GET /api/jobs/saved` — saved jobs
- `POST /api/jobs/:id/save` — toggle save
- `GET/POST/PUT/DELETE /api/applications` — CRUD
- `GET/PUT /api/profile` — profile
- `POST /api/ai/match-score` — AI job fit scoring
- `POST /api/ai/cover-letter` — AI cover letter generation
- `POST /api/ai/resume-analyze` — AI resume analysis
- `POST /api/ai/interview-questions` — AI interview question generation
- `POST /api/ai/interview-feedback` — AI answer feedback
