# Project Tasks Log

_Last updated: 2025-10-31_

## Completed
- [x] Repository onboarding: reviewed introduction, authentication, quickstart, and all API docs/examples to map UI requirements; noted rate limits and documentation inconsistencies to clarify during implementation.
- [x] Hardened `scripts/install.sh` for offline-friendly nvm usage and installed dependencies under Node 22.
- [x] Drafted information architecture covering dashboard, uploads, project creation, monitoring, and presets (`project-manager/information-architecture.md`).
- [x] Auth-enabled app shell implementation plan covering tooling upgrades, layout scaffolding, and supporting infrastructure (`project-manager/app-shell-plan.md`).
- [x] Upgraded tooling: React Router v6, React Query, Tailwind CSS; refreshed run/install scripts and Tailwind/PostCSS config to align with Node 22 workflow.
- [x] Implemented authentication key handling (context, modal, remember device option) and runnable app shell with responsive navigation, top bar, and placeholder feature pages.
- [x] Restored Vite entry HTML so the shell renders (`index.html`) and verified `npm run build`.
- [x] Outlined incremental API integration milestones (`project-manager/api-integration-plan.md`).
- [x] Milestone 1 (uploads) foundations: enhanced API client with error/rate-limit metadata, added TanStack Query hooks, built uploads table with filters and upload URL request modal.
- [x] Milestone 2 kickoff: defined project types, queries, projects table with filters/search, and project detail skeleton with status polling + clip previews.
- [x] Added global toast notifications (NotificationProvider) with hooks wired into upload mutations, project errors, and status completions.
- [x] Expanded project detail outputs: dedicated sections for reframe, dubbing, and caption assets with nullable URL handling plus status timeline summary.
- [x] Milestone 3 groundwork: preset typings, TanStack query hook, favorites storage, and Presets UI with filters/search/pagination and rate-limit awareness.
- [x] Documented open API questions and assumptions (`project-manager/open-questions.md`).
- [x] Creation workflow scaffolding: manual form validation for clips, reframe, and dubbing with mutations, notifications, and navigation to project details.
- [x] Monitoring plan drafted covering dashboard widgets, polling cadence, and status timeline strategy (`project-manager/monitoring-plan.md`).
- [x] Dashboard widgets live: aggregated KPIs, recent activity feed, manual refresh, and rate-limit guard.
- [x] Project detail polling now backs off exponentially, stops on terminal states, and refreshes clips once on completion.
- [x] Result presentation plan drafted outlining dashboard/detail asset requirements (`project-manager/result-presentation-plan.md`).
- [x] Implemented dashboard result cards (“Top Clips”, “Recent Assets”) with copy/download actions on dashboard.
- [x] Enhanced project detail outputs with dedicated panels, copy-anywhere actions, and copy-all utility.
- [x] Hooked dubbing creation form into `get-dubbing-languages` with API-backed selectors and graceful fallback.
- [x] Added Create settings tab to persist preferred language, captions preset, export resolution, and orientation per session.
- [x] Drafted API presentation plan mapping response fields to UI projections (`project-manager/api-presentation-plan.md`).
- [x] Logged doc/example inconsistencies in `project-manager/open-questions.md` so API owners can clarify schema mismatches before further integration work.
- [x] Polished result presentation UX: virality badges, collapsible asset lists, refined skeletons, retry messaging, and rate-limit awareness across dashboard & project detail.
- [x] Extended Presets settings view with API key snippet, preferences summary, and catalog stats; tied documentation updates into README.
- [x] Migrated creation workflows to shared React Hook Form + Zod infrastructure, persisted defaults to localStorage, and documented rate-limit friendly submission behaviour.

## In Progress
- [ ] Evaluate cross-cutting tasks (error handling unification, accessibility sweep, test coverage).

## Pending / Next Up
- [ ] Implement automated tests or scripted validation once major flows stabilize.

## Notes
- Rate limit: 10 requests/minute per API key; design polling/backoff accordingly.
- Uploads max 5 GB; videos MP4/MOV. Some workflows cap duration (clips ≤3h, reframe/dubbing ≤15min).
- Dubbing languages available via `get-dubbing-languages`; preset IDs via `get-all-presets`.
- Example docs include incorrect request URLs/fields—verify against main API docs before wiring UI.
- Preset metadata depth (e.g., style previews) remains unclear—confirm with API team before designing preview cards.
- Capture project status history once API exposes event timeline to replace current placeholder.
