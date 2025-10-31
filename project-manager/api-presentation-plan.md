# API Presentation Plan

_Last updated: 2025-10-31_

Purpose: ensure every meaningful field returned by the public GET endpoints is surfaced (or consciously ignored) in the UI. Items stay unchecked until the value is rendered, summarized, or otherwise actionable in the product experience.

## GET /get-all-projects
- [x] `projects[].thumbnail` — preview images in project list/detail header
- [x] `projects[].billedDuration` — show billed usage in list cards
- [x] `projects[].genre` — surface as project tag/filter
- [x] `projects[].topics` — chip list or hover detail for quick insight
- [x] `projects[].clipDurations` — display preferred clip ranges
- [x] `projects[].selectedStart` / `selectedEnd` — indicate trimmed window
- [x] `projects[].reframeClips` — show reframe flag in summary
- [x] `projects[].exportResolution` — include in config summary
- [x] `projects[].exportOrientation` — include in config summary/filter
- [x] `projects[].captionsPreset` — display preset name badge
- [x] `projects[].enableCaptions` / `enableEmojis` / `enableHighlights` — surface toggle state
- [x] `projects[].language` — expose original language in list/detail
- [x] `projects[].dubbingLanguage` — show target language when present
- [x] `projects[].translateTranscription` / `translationLanguages` — bubble up translation status
- [x] `projects[].metadata.*` (width, height, aspectRatio, size, bitrate, fps, duration, rotation, resolution, codec*, format*) — create expandable technical metadata panel
- [x] `projects[].urls.audioFile` / `videoFile` — quick access links in dashboards/detail
- [x] Pagination totals (`currentPage`, `totalPages`, `totalProjects`) — expose list summary/footer counts

## GET /get-project-details
- [x] `thumbnail` — hero image on detail header
- [x] `clipDurations` — display preferred ranges for new clip creation
- [x] `topics` — highlight detected themes
- [x] `metadata.*` — reuse technical breakdown component
- [x] `urls.videoFile` / `audioFile` — dedicated download buttons
- [x] `sourceVideo` — link to original asset when provided
- [x] `selectedStart` / `selectedEnd` — show extracted window
- [x] `translationLanguages` — detail translation coverage
- [x] `captionsPreset`, `enableCaptions`, `enableEmojis`, `enableHighlights` — call out caption settings
- [x] `reframeClips`, `exportResolution`, `exportOrientation` — show output configuration

## GET /get-project-clips
- [x] `clipWithCaptionsUrl` — add optional download button
- [x] `topic` — display as chip or label per clip card
- [x] `caption` — show copy or preview snippet
- [x] `language` — badge for clip locale
- [x] `translationLanguages` — multi-language tags
- [x] `viralityScore` — ranked indicator with thresholds
- [x] `metadata.*` — advanced clip stats (dimensions, fps, size, codec)
- [x] `createdAt` / `updatedAt` — list timestamps for sorting/history

## GET /get-project-status
- [x] Basic fields (`projectType`, `source`, `status`) already shown — verify
- [ ] Future keys (`processing`, `completed`, `failed`, `cancelled`, `clipping`, `captions`, `reframe`, `dubbing`) — design status timeline once populated

## GET /get-all-uploads
- [x] `fileType` — iconography in uploads table
- [x] `fileSize` — human-readable size column
- [x] `contentType` — tooltip showing MIME
- [x] `status` — confirm badge styling matches API vocabulary
- [x] Pagination totals (`currentPage`, `totalPages`, `totalUploads`) — table footer

## GET /get-all-presets
- [x] `source` — indicate system vs studio presets
- [x] Pagination totals (`currentPage`, `totalPages`, `totalPresets`) — presets view summary
- [x] Status codes (`401`, `429`, `500`) — incorporate into error handling toasts

## GET /get-dubbing-languages
- [x] `sourceLanguages[].name/code` — already in creation settings, ensure fallback messaging
- [x] `targetLanguages[].name/code` — mirror usage and expose metadata if list grows (e.g., grouping by locale)

## GET /get-all-uploads (status buckets)
- [x] Derived counts for `upload`, `verified`, `rejected` — surface aggregate chips for quick filtering

## Cross-cutting
- [x] Document any fields intentionally omitted with rationale (see notes below)
- [x] Align empty/error/loading states with new data points (e.g., metadata panel skeleton)

### Omitted Field Notes
- `projects[].metadata.codecFullName` / `formatFullName` — verbose strings excluded from primary layout; revisit as tooltip content once advanced details pane lands.
- `projects[].topics` shows chips when populated; empty array renders helper copy instead of blank space.
- Future status detail objects on `get-project-status` remain undocumented until API exposes them; timeline currently anchors on current status + timestamps only.
