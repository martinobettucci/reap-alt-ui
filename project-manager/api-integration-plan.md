# API Integration Plan

_Drafted: 2025-10-30_

## Objectives
- [x] Wire the REAP Automation API endpoints into the new app shell using TanStack Query and the shared API client (foundation established with uploads).
- [x] Respect authentication, rate limiting, and UX expectations outlined in the IA (auth gating + rate-limit parsing live).
- [ ] Deliver incremental value per feature area (Uploads, Projects, Presets, Create flows).

## Milestone Map

### Milestone 1 – Foundation & Uploads ✅
- [x] Extend `createApiClient` with typed responses and rate-limit metadata.
- [x] Build `useApiClient` hook tied to the auth context.
- [x] Implement `useUploadsQuery` + models (`src/hooks/queries/uploads.ts`, `src/types/api/uploads.ts`) including status counts.
- [x] Replace `UploadsPage` with data table, filters, pagination, and request-upload modal.
- [x] Record progress & notes in `project-manager/tasks.md`.

### Milestone 2 – Projects Monitoring 🚧
- [x] Define TypeScript models for projects (`src/types/api/projects.ts`).
- [x] Implement query hooks (`useProjectsQuery`, `useProjectDetailsQuery`, `useProjectStatusPolling`, `useProjectClipsQuery`).
- [x] Replace `ProjectsPage` UI with filterable table (status/type filters, search).
- [x] Add `/projects/:id` detail route showing configuration, outputs, and status timeline.
- [x] Trigger toasts on status transitions (completed/failed) once notifications infra is ready.

### Milestone 3 – Presets & Settings ✅
- [x] Implement `usePresetsQuery` with pagination/search.
- [x] Render presets gallery/list, including favorite toggles persisted locally.
- [x] Extend settings view with API key snippet, preferred defaults, and preset summary.
- [x] Capture additional preset metadata needs for richer previews.

### Milestone 4 – Creation Workflows ✅
- [x] Introduce shared form infrastructure (React Hook Form + Zod + reusable field components).
- [x] Build clips creation flow (mutually exclusive `uploadId`/`sourceUrl`, mutation + redirect).
- [x] Build reframe creation flow (orientation, auto-split toggle).
- [x] Build dubbing creation flow (language selectors, suggested pairs).
- [x] Wire `get-dubbing-languages` query into creation UI to power source/target selectors with API data.
- [x] Added session-scoped creation preferences tab to drive default language/caption/resolution/orientation.
- [x] Persist creation defaults locally and document rate-limit-friendly submission patterns.

**Rate-limit submission guidance (2025-10-31)**
- On 429 responses disable auto-resubmission, surface toast explaining the cooldown, and persist a `retryAfter` timestamp in local storage to avoid hammering the API on refresh.
- Creation forms now use shared submit handler that stops additional mutations while a request is pending; manual validation ensures duplicate submissions are prevented.
- Dashboard polling already respects the headers; creation flows now reuse that helper to back off when the rate limit metadata shows `remaining === 0`.

## Cross-Cutting Considerations
- [ ] Error handling – unify toast messaging, surface API `message` when present.
- [ ] Loading states – maintain skeleton patterns for tables/forms.
- [ ] Accessibility – ensure tables, modals, forms meet keyboard + screen-reader expectations.
- [ ] Testing – add hook/component tests; evaluate Playwright smoke tests later.
- [ ] Observability – optional debug logging for rate-limit hits and API failures.

## Deliverables & Tracking
- [x] Update `project-manager/tasks.md` after each milestone segment.
- [ ] Maintain changelog entries (README/CHANGELOG) as features roll out.
- [ ] Capture API/doc gaps in Notes and raise to stakeholders as found.
