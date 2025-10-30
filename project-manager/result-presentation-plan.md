# Result Presentation Plan

_Last updated: 2025-10-30_

## Goals
- [x] Enumerate result types (clips, dubbed media, reframed video, caption files) and required data sources.
- [x] Define UI components and layout for presenting results on dashboard and project detail screens.
- [x] Capture download / share interactions, including copy-to-clipboard and open-in-new-tab behaviour.
- [ ] Outline empty/loading/error states tailored to each result type.

## Data Requirements
- [x] `get-project-clips` — provides clip metadata (`clipUrl`, `title`, `duration`, `viralityScore`).
- [x] `get-project-details.urls` — contains asset URLs for reframe/dubbing/captions (nullable).
- [x] `get-all-projects` — includes summary fields for virality or status badges surfaced on dashboard cards.
- [ ] Confirm presence of caption/dubbing asset MIME types/filenames (if absent, derive from URL or show generic label).
- [ ] Confirm whether virality score exists for non-clipping outputs; otherwise hide metric where not applicable.

## UI Concepts
- [x] **Dashboard widgets**
  - [x] “Top Clips” card: list top 3 clips by virality score with quick download buttons.
  - [x] “Recent Assets” card: display most recent outputs (clip/dubbing/reframe) with timestamp and type badge.
- [x] **Project detail enhancements**
  - [x] Clips grid (completed).
  - [x] Dubbing panel: list available dubbed tracks with language labels + download action.
  - [x] Reframe panel: hero download button + metadata (orientation, resolution).
  - [x] Captions panel: table of caption files with format (SRT/VTT) and copy link button.
  - [x] Action bar: global “Copy all asset links” utility.

## Interaction & UX
- [x] Downloads open in new tab, but also provide copy link button for quick sharing.
- [x] Show toast on successful copy/download initiation.
- [x] Disable buttons when URL missing; include tooltip explaining why (e.g., “Asset pending completion”).
- [ ] For large lists, use collapsible sections to avoid overwhelming the page.
- [ ] Expose virality score as pill showing qualitative label (e.g., Excellent ≥8, Good ≥6).

## States & Feedback
- [ ] Loading skeletons for clips/assets (match dashboard aesthetic).
- [x] Empty states when project still processing or asset not generated.
- [ ] Error banner if asset fetch fails, with retry link.
- [ ] Inline badges for stale data when rate limit prevents auto-refresh (prompt manual refresh once headers allow).

## Next Steps
- [x] Draft requirements (this document).
- [x] Implement dashboard “Top Clips” and “Recent Assets” cards.
- [x] Implement enhanced asset panels on project detail.
- [x] Tie copy/download feedback into global notification system.
- [ ] Validate API metadata questions with platform team (see open-questions.md).
