# Monitoring & Status Plan

_Last updated: 2025-10-30_

## Goals
- [x] Surface project/asset progress on the dashboard while respecting the 10 req/min rate limit.
- [ ] Provide per-project timelines with meaningful status history and failure context.
- [x] Offer at-a-glance metrics (counts, recent completions, failures) without hammering the API.

## Dashboard Strategy
- [x] **Aggregate Widgets**
  - [x] Fetch `get-all-projects?pageSize=20` every 60s to populate counts: processing, completed (last 24h), failed (last 24h).
  - [x] Use TanStack Query with `refetchInterval: 60_000` and `staleTime: 60_000` to prevent over-polling.
  - [x] Derive counts client-side; avoid extra API calls for each metric.
- [x] **Recent Activity Feed**
  - [x] Reuse the same project list query; slice the latest events (ordered by `updatedAt`).
  - [x] Display status badge + project type + timestamp; clicking routes to `/projects/:id`.
- [x] **Rate-Limit Awareness**
  - [x] Continue surfacing `rateLimit.remaining` in the header; if remaining <2, show warning toast and pause auto-refresh until reset.
- [x] **Manual Refresh**
  - [x] Add “Refresh” button that calls `refetch()`; disable when `isFetching` or when remaining limit is at 0.

## Project Detail Enhancements
- [x] **Status Timeline**
  - [x] Pending API: add event array once provided. For now, synthesize timeline using `createdAt`, `updatedAt`, status label, and last polling timestamp.
- [x] **Polling Backoff**
  - [x] Use `useProjectStatusPolling` with dynamic intervals: 5s for first 2 minutes, then 15s, then 30s up to max 60s.
  - [x] Stop polling when status ∈ {`completed`, `failed`, `cancelled`}.
- [ ] **Failure Context**
  - [ ] TODO: if API exposes `errorMessage`, show callout with actions (retry, contact support).
- [x] **Clips Refresh**
  - [x] When status transitions to `completed`, refetch clips query once (no continuous polling).

## Upload Monitoring (Stretch)
- [ ] Add optional upload table widget on dashboard using `get-all-uploads?page=1&pageSize=10`. Refresh every 120s or on manual request.

## Next Actions
- [x] Implement dashboard query using `useProjectsQuery` with `refetchInterval`/`select` for summarized data.
- [x] Build KPI cards and recent activity list using derived counts/time formatting.
- [x] Update project detail to use exponential backoff and display synthesized timeline.
- [ ] Revisit when API provides event history and failure diagnostics.
