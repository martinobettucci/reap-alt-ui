# Result Presentation Plan

_Last updated: 2025-10-31_

## Goals
- [x] Enumerate result types (clips, dubbed media, reframed video, caption files) and required data sources.
- [x] Define UI components and layout for presenting results on dashboard and project detail screens.
- [x] Capture download / share interactions, including copy-to-clipboard and open-in-new-tab behaviour.
- [x] Outline empty/loading/error states tailored to each result type (dashboard cards + detail panels now document skeleton, empty, and retry flows).

## Data Requirements
- [x] `get-project-clips` — provides clip metadata (`clipUrl`, `title`, `duration`, `viralityScore`).
- [x] `get-project-details.urls` — contains asset URLs for reframe/dubbing/captions (nullable).
- [x] `get-all-projects` — includes summary fields for virality or status badges surfaced on dashboard cards.
- [x] Confirm presence of caption/dubbing asset MIME types/filenames (none provided; UI infers from URL extension and falls back to generic labels).
- [x] Confirm whether virality score exists for non-clipping outputs (exclusive to clipping; other panels suppress the metric).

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
- [x] For large lists, use collapsible sections to avoid overwhelming the page (caption, dubbing, and additional asset lists collapse beyond four items).
- [x] Expose virality score as pill showing qualitative label (Excellent ≥8, Strong ≥6, Steady ≥4, Needs review otherwise).

## States & Feedback
- [x] Loading skeletons for clips/assets (match dashboard aesthetic).
- [x] Empty states when project still processing or asset not generated.
- [x] Error banner if asset fetch fails, with retry link.
- [x] Inline badges for stale data when rate limit prevents auto-refresh (prompt manual refresh once headers allow).

## Next Steps
- [x] Draft requirements (this document).
- [x] Implement dashboard “Top Clips” and “Recent Assets” cards.
- [x] Implement enhanced asset panels on project detail.
- [x] Tie copy/download feedback into global notification system.
- [x] Validate API metadata questions with platform team (see open-questions.md).
