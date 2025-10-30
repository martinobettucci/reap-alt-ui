# App Shell Implementation Plan

_Drafted: 2025-10-30_

## Goals
- [x] Establish a responsive, accessible layout matching the IA (persistent navigation, content area, notifications placeholder).
- [x] Centralize authentication key management so API requests stay gated until a valid key exists.
- [x] Upgrade routing/state tooling (React Router v6, React Query) to support navigation and data flows.
- [x] Provide scaffolding for future feature pages without leaving dead routes or inconsistent styling.

## Phase 1 – Tooling & Dependencies
- [x] Update to React Router v6 and adjust route structure (`<BrowserRouter>`, `<Routes>`, shared route config).
- [x] Add TanStack Query + devtools and wrap `main.tsx` with `QueryClientProvider` (retry/backoff defaults).
- [x] Install Tailwind, autoprefixer, postcss; configure Tailwind palette/typography and replace `index.css` with directives.

✅ Deliverable: modernized dependencies + baseline CSS pipeline.

## Phase 2 – Application Layout Skeleton
- [x] Build layout components (`AppLayout`, `SidebarNav`, `TopBar`, content wrapper) with responsive behavior.
- [x] Implement auth provider (memory + optional localStorage) and expose hooks.
- [x] Wire routes to wrap feature placeholders inside the shared layout.

✅ Deliverable: navigable shell with placeholder content and key management modal.

## Phase 3 – Authentication Flow UX
- [x] Add API key modal with remember-device option and validation placeholder.
- [x] Introduce `RequireApiKey` guard component and apply to protected views.

✅ Deliverable: functional auth gating for future API integration.

## Phase 4 – Infrastructure Enhancements
- [ ] Implement toast/notification provider plus `useNotify` hook.
- [x] Surface rate-limit awareness (parsed in API client, exposed via hook contexts).
- [ ] Add automated tests or documented manual verification steps.
- [ ] Update README/tasks with usage instructions once infra stabilizes.

📌 Outstanding items remain to complete once data integrations mature.

## Risks & Dependencies
- [x] Tailwind integration verified against Vite/PostCSS pipeline.
- [x] Legacy placeholder pages replaced during Phase 2.
- [ ] Confirm lightweight auth validation endpoint (e.g., `get-all-presets?pageSize=1`) before enforcing server-side ping.

## Acceptance Criteria
- [x] App boots via `scripts/run.sh` with new dependencies.
- [x] Sidebar responsive + top bar reflects auth status.
- [x] API key modal blocks data routes when key missing.
- [x] QueryClient + API client wired for future data hooks.
- [x] Project tasks updated after each completed phase.
