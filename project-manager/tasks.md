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

## In Progress
- [ ] Prepare Milestone 2 (projects monitoring) implementation notes before wiring UI.

## Pending / Next Up
- [ ] Prototype upload management UI: request upload URL, handle client-side upload, list existing uploads with pagination/status filtering.
- [ ] Outline project creation forms for clips, reframe, and dubbing, including validation for required fields and plan constraints.
- [ ] Plan project monitoring views (aggregated dashboard + per-project detail) with polling respecting 10 RPM rate limit.
- [ ] Define result presentation for generated clips/dubbed outputs, including download links and virality score surfacing.
- [ ] Document outstanding questions from docs/examples inconsistencies (e.g., extra fields in examples) to reconcile before implementation.
- [ ] Implement API client abstraction with rate-limit aware retry/backoff handling.

## Notes
- Rate limit: 10 requests/minute per API key; design polling/backoff accordingly.
- Uploads max 5 GB; videos MP4/MOV. Some workflows cap duration (clips ≤3h, reframe/dubbing ≤15min).
- Dubbing languages available via `get-dubbing-languages`; preset IDs via `get-all-presets`.
- Example docs include incorrect request URLs/fields—verify against main API docs before wiring UI.
