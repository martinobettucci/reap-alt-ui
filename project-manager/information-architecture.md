# Information Architecture & UX Outline

_Drafted: 2025-10-30_

The REAP automation console centers on a creator workflow that moves from authentication → asset preparation → project orchestration → monitoring → results distribution. The UI should make that sequence obvious, while still allowing power-users to jump directly into later stages when reusable assets already exist.

## Global Structure
- **App Shell**: Persistent sidebar (navigation + project context) and top action bar (API key status, notifications, user menu). Responsive breakpoint collapses sidebar into a docked drawer.
- **Top-Level Navigation** (ordered by typical flow):
  1. `Dashboard` – pulse overview of active jobs, rate-limit status, quick actions.
  2. `Uploads` – manage source assets, request new upload URLs, inspect statuses.
  3. `Projects` – list/search automation projects across types.
  4. `Create` – unified creation hub with tabs for Clips, Reframe, Dubbing.
  5. `Presets & Settings` – caption presets catalog, API key management, global defaults.

## Cross-Cutting Concerns
- **Authentication**: require API key entry before enabling data actions. Store key in memory + optional `localStorage` (opt-in “remember this device”). Validate key via lightweight call (`get-all-presets` or `get-all-projects?pageSize=1`) and surface error states.
- **Networking**: central `apiClient` that injects Authorization header, handles 429 backoff, and wraps JSON error formatting.
- **State/Data**: introduce React Query for caching/polling project status, with global query error boundary tied to notification system.
- **Notifications**: toast system for success/failure; reserved system banner slot for rate-limit warnings or revoked keys.

## Feature Areas

### Dashboard
- KPI tiles: active projects (processing/completed/failed counts), uploads verified vs pending, recent virality highlights.
- Activity feed: latest job events (created, completed, failed). Poll `get-all-projects` with `headless` query limited to recent page.
- Quick Actions: buttons linking to Create tabs, “Get Upload URL”, “Check Presets”.

### Uploads
- Data Source: `get-all-uploads` (paginated, status filters).
- Layout: table view (filename, status badge, size, updatedAt) + detail drawer for metadata.
- Call-to-action: “Request upload URL” button launching modal form (filename). After POST `get-upload-url`, display returned URL + ID with copy actions and client-side instructions for PUT upload. Provide inline reminder about immediate upload requirement and 5 GB cap.
- Filters: status (upload/verified/rejected), search by filename, pagination controls respecting 10 RPM.

### Create Hub
- Tabbed interface for Clips, Reframe, Dubbing. Each tab shares:
  - **Source Selector**: choose existing upload (table picker backed by `get-all-uploads`) or enter external source URL (clips only).
  - **Configuration Panels**: use segmented cards for required vs optional settings.
  - **Validation**: enforce field requirements per API docs (e.g., language codes, export orientation/resolution combos, length constraints).
  - **Summary Sidebar**: show estimated billing metrics, selected presets, target languages.
- **Clips Tab**:
  - Fields: genre, export orientation/resolution, reframe toggle, captions preset (fetch via `get-all-presets`), caption enhancements, language + translation language, optional segment selection.
  - Submit: POST `create-clips`; on success push to project detail view and show toast.
- **Reframe Tab**:
  - Fields: uploadId picker, orientation, genre, auto-split toggle.
  - Submit: POST `create-reframe`.
- **Dubbing Tab**:
  - Fields: uploadId picker, sourceLanguage (dropdown from `get-dubbing-languages.sourceLanguages`), targetLanguage (same endpoint), optional translation toggles if UI extension planned.
  - Submit: POST `create-dubbing`.

### Projects
- List View:
  - Retrieves `get-all-projects` with pagination, filtering by type/status/search.
  - Cards or table rows showing project title, type, status, created timestamp, billedDuration.
  - Bulk actions: refresh selected, open detail, copy project ID.
- Detail View (`/projects/:id`):
  - **Summary Header**: status badge, progress indicator, project type, created/updated, billed duration.
  - **Configuration Panel**: read-only fields from `get-project-details`.
  - **Progress Tracking**: live status updates via `get-project-status` polling with exponential backoff to honor rate limit (start at 5 s, max 60 s). Display timeline of status changes.
  - **Outputs**:
    - For clips: table/grid of clips from `get-project-clips` (clipUrl preview/download, title, duration, virality score).
    - For dubbing/reframe: asset download links from `projectDetails.urls`, translation languages, etc.
  - **Error Handling**: if status `failed`, surface error guidance and quick link to recreate with previous config.

### Presets & Settings
- **Caption Presets**: gallery list using `get-all-presets`. Each card shows name, ID, sample styling (placeholder until API returns style metadata). Option to mark favorites for quick access in forms.
- **API Key Management**: form to set/clear key, show obfuscated stored value when remembered. Provide environmental guidance (don’t store in shared machines).
- **Global Defaults**: optional section for preferred genre, export orientation, etc., stored locally for pre-populating create forms.

## Supporting Components & Utilities
- **API Layer** (`src/api/`):
  - `client.ts`: fetch wrapper injecting headers, handling JSON parsing, mapping non-2xx responses to structured errors.
  - Endpoint modules for uploads, projects, presets, dubbing languages, creation actions.
- **Hooks**:
  - `useAuthKey` (context + storage management).
  - Query hooks per resource (e.g., `useUploads`, `useProject`, `useProjectClips`).
  - Mutation hooks for creation endpoints returning typed responses.
- **UI Components**:
  - Reusable form controls styled per `styling-guide.md` (modal, tabs, tables, status badges, copy-to-clipboard buttons).
  - Layout primitives: `AppLayout`, `SidebarNav`, `TopBar`, `ContentArea`.
  - Feedback: `EmptyState`, `ErrorAlert`, `RateLimitNotice`.

## Technical Considerations
- **Routing**: adopt React Router v6 (upgrade dependencies) with routes: `/`, `/uploads`, `/create/:type`, `/projects`, `/projects/:id`, `/presets`.
- **Type Safety**: define shared TypeScript interfaces for API responses under `src/types/api.ts` aligned with docs to avoid drift.
- **Polling Strategy**: central utility that staggers requests, cancels once project completed/failed, and prevents overlapping pollers per project ID.
- **Accessibility**: ensure modals and toasts are screen-reader friendly; include keyboard shortcuts for navigation (e.g., `g u` for uploads).
- **Rate Limit Awareness**: surface remaining requests via response headers when available; degrade gracefully if hitting 429 (auto retry using `Retry-After`).

## Open Questions / Follow-Ups
- Docs examples include extraneous fields (e.g., `orientation` on create-clips) — confirm actual API schema via sandbox or clarify with API team.
- Determine storage policy for upload URLs (do we persist on server or prompt users to download instructions?).
- Clarify if webhooks are available for completion events to reduce polling frequency.
- Confirm preset metadata availability beyond name/ID for richer previews.
