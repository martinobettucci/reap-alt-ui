# Project Tasks Log

_Last updated: 2025-10-30_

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

## In Progress
- [x] Implemented dashboard widgets (counts, recent activity) using shared project query with rate-limit aware polling guard.
- [ ] Enhance project detail polling backoff and single-shot clip refresh per monitoring plan.

## Pending / Next Up
- [ ] Define result presentation for generated clips/dubbed outputs, including download links and virality score surfacing.
- [ ] Document outstanding questions from docs/examples inconsistencies (e.g., extra fields in examples) to reconcile before implementation.

## Notes
- Rate limit: 10 requests/minute per API key; design polling/backoff accordingly.
- Uploads max 5 GB; videos MP4/MOV. Some workflows cap duration (clips ≤3h, reframe/dubbing ≤15min).
- Dubbing languages available via `get-dubbing-languages`; preset IDs via `get-all-presets`.
- Example docs include incorrect request URLs/fields—verify against main API docs before wiring UI.
- Preset metadata depth (e.g., style previews) remains unclear—confirm with API team before designing preview cards.
- Capture project status history once API exposes event timeline to replace current placeholder.
