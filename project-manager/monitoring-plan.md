# Monitoring & Status Plan

_Last updated: 2025-10-30_

## Goals
- Surface project/asset progress on the dashboard while respecting the 10 req/min rate limit.
- Provide per-project timelines with meaningful status history and failure context.
- Offer at-a-glance metrics (counts, recent completions, failures) without hammering the API.

## Dashboard Strategy
- **Aggregate Widgets**
  - Fetch `get-all-projects?pageSize=20` every 60s to populate counts: processing, completed (last 24h), failed (last 24h).
  - Use TanStack Query with `refetchInterval: 60_000` and `staleTime: 60_000` to prevent over-polling.
  - Derive counts client-side; avoid extra API calls for each metric.
- **Recent Activity Feed**
  - Reuse the same project list query; slice the latest events (ordered by `updatedAt`).
  - Display status badge + project type + timestamp; clicking routes to `/projects/:id`.
- **Rate-Limit Awareness**
  - Continue surfacing `rateLimit.remaining` in the header; if remaining <2, show warning toast and pause auto-refresh until reset.
- **Manual Refresh**
  - Add “Refresh” button that calls `refetch()`; disable when `isFetching` or when remaining limit is at 0.

## Project Detail Enhancements
- **Status Timeline**
  - Pending API: add event array once provided. For now, synthesize timeline using `createdAt`, `updatedAt`, status label, and last polling timestamp.
- **Polling Backoff**
  - Use `useProjectStatusPolling` with dynamic intervals: 5s for first 2 minutes, then 15s, then 30s up to max 60s.
  - Stop polling when status ∈ {`completed`, `failed`, `cancelled`}.
- **Failure Context**
  - TODO: if API exposes `errorMessage`, show callout with actions (retry, contact support).
- **Clips Refresh**
  - When status transitions to `completed`, refetch clips query once (no continuous polling).

## Upload Monitoring (Stretch)
- Add optional upload table widget on dashboard using `get-all-uploads?page=1&pageSize=10`. Refresh every 120s or on manual request.

## Next Actions
1. Implement dashboard query using `useProjectsQuery` with `refetchInterval`/`select` for summarized data.
2. Build KPI cards and recent activity list using derived counts/time formatting.
3. Update project detail to use exponential backoff and display synthesized timeline.
4. Revisit when API provides event history and failure diagnostics.
